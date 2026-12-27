//! CR431: the app's own intelligence, a model the app calls for what its own screens need. The Core and Pi call models
//! for the turn; this is the one place the app calls one by itself, with the OpenRouter key it already keeps, a model of
//! its own and a switch. Its first use is CR430's phase 3: a short phrase of what a turn did, for the Activity line,
//! written from the agent's final answer alone. Nothing goes out with no key or with the switch off, a failure is
//! silence (the screen keeps what it had), and the key never reaches the screen.

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::time::Duration;
use tauri::{AppHandle, Manager};

const SETTINGS_FILE: &str = "app-intelligence.v1.json";
const CHAT_URL: &str = "https://openrouter.ai/api/v1/chat/completions";
const PHRASE_TIMEOUT: Duration = Duration::from_secs(20);
/// The cheapest of the Core's own catalogue (`consult`'s "lite"), about $0.10 a million tokens in.
pub(crate) const DEFAULT_MODEL: &str = "deepseek/deepseek-v4-flash";
const MODEL_LIMIT: usize = 200;
/// A long answer is sent by its start and its end, where an answer says what it did.
const ANSWER_LIMIT: usize = 6000;
const PHRASE_LIMIT: usize = 120;

#[derive(Clone, Serialize, Deserialize, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub(crate) struct AppIntelligenceSettings {
    #[serde(default = "on")]
    pub enabled: bool,
    #[serde(default = "default_model")]
    pub model: String,
}

fn on() -> bool {
    true
}

fn default_model() -> String {
    DEFAULT_MODEL.to_string()
}

impl Default for AppIntelligenceSettings {
    fn default() -> Self {
        Self { enabled: true, model: default_model() }
    }
}

/// What the screen is told: the settings and the default model to offer back.
#[derive(Clone, Serialize, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub(crate) struct AppIntelligenceView {
    pub enabled: bool,
    pub model: String,
    pub default_model: String,
}

fn view(settings: AppIntelligenceSettings) -> AppIntelligenceView {
    AppIntelligenceView { enabled: settings.enabled, model: settings.model, default_model: default_model() }
}

pub(crate) fn read_settings(path: &Path) -> AppIntelligenceSettings {
    std::fs::read_to_string(path)
        .ok()
        .and_then(|text| serde_json::from_str::<AppIntelligenceSettings>(&text).ok())
        .filter(|settings| typed_model(&settings.model).is_ok())
        .unwrap_or_default()
}

fn write_settings(path: &Path, settings: &AppIntelligenceSettings) -> Result<(), String> {
    let text = serde_json::to_string_pretty(settings).map_err(|error| error.to_string())?;
    let temporary = path.with_extension("json.tmp");
    std::fs::write(&temporary, text)
        .and_then(|_| std::fs::rename(&temporary, path))
        .map_err(|error| format!("Could not keep the app's model setting: {error}"))
}

/// A model as typed: an OpenRouter model id, one word; an empty field takes the default back.
pub(crate) fn typed_model(value: &str) -> Result<String, String> {
    let model = value.trim();
    if model.is_empty() {
        return Ok(default_model());
    }
    if model.len() > MODEL_LIMIT || model.chars().any(|character| character.is_whitespace() || character.is_control()) {
        return Err("That does not look like an OpenRouter model id, such as deepseek/deepseek-v4-flash.".to_string());
    }
    Ok(model.to_string())
}

pub(crate) fn save_settings(path: &Path, enabled: bool, model: &str) -> Result<AppIntelligenceView, String> {
    let settings = AppIntelligenceSettings { enabled, model: typed_model(model)? };
    write_settings(path, &settings)?;
    Ok(view(settings))
}

/// The answer as sent: trimmed, and a long one by its start and its end.
fn bounded_answer(answer: &str) -> String {
    let answer = answer.trim();
    let count = answer.chars().count();
    if count <= ANSWER_LIMIT {
        return answer.to_string();
    }
    let half = ANSWER_LIMIT / 2;
    let start: String = answer.chars().take(half).collect();
    let end: String = answer.chars().skip(count - half).collect();
    format!("{start}\n…\n{end}")
}

/// The request for a phrase: the model, an instruction, and the final answer, nothing else of the turn.
pub(crate) fn phrase_request(model: &str, answer: &str, language: &str) -> Value {
    let instruction = format!(
        "You write one short line for a list in a desktop app. It says what an AI agent did in its last turn, read from \
         the agent's final answer. Write in {language}. At most ten words, in the past tense, no ending period, no \
         quotes, no names, no greeting, nothing but the line. Say the kind of act the answer really is. If the agent \
         carried out work (edited, ran, created, fixed, searched), say that work. If it only answered, explained, \
         advised, compared or asked a question, say that with a verb such as explained, advised, compared or asked, \
         and never as if the thing advised had been done: advice about a habit is \"Advised how to make a habit last\", \
         not \"Adjusted the habit\"."
    );
    json!({
        "model": model,
        "max_tokens": 120,
        // A reasoning model can spend the whole budget thinking and answer nothing (seen with DeepSeek V4 Flash, 2026-12-27).
        "reasoning": { "enabled": false },
        "temperature": 0.2,
        "messages": [
            { "role": "system", "content": instruction },
            { "role": "user", "content": bounded_answer(answer) },
        ],
    })
}

/// The phrase in an answer from OpenRouter: the first line of the first choice, without quotes or a closing period.
pub(crate) fn phrase_of(response: &Value) -> Option<String> {
    let content = response.pointer("/choices/0/message/content")?.as_str()?;
    let line = content.lines().map(str::trim).find(|line| !line.is_empty())?;
    let line = line.trim_matches(|character: char| matches!(character, '"' | '\'' | '“' | '”' | '*' | '`')).trim();
    let line = line.strip_suffix('.').unwrap_or(line).trim();
    if line.is_empty() {
        return None;
    }
    Some(if line.chars().count() > PHRASE_LIMIT { format!("{}…", line.chars().take(PHRASE_LIMIT - 1).collect::<String>()) } else { line.to_string() })
}

/// Ask the app's own model for a phrase. No key, the switch off or an empty answer send nothing; any failure is `None`.
pub(crate) async fn turn_phrase(settings: &AppIntelligenceSettings, key: Option<String>, url: &str, answer: &str, language: &str) -> Option<String> {
    if !settings.enabled || answer.trim().is_empty() {
        return None;
    }
    let key = key.filter(|key| !key.trim().is_empty())?;
    let _ = rustls::crypto::ring::default_provider().install_default();
    let client = reqwest::Client::builder().timeout(PHRASE_TIMEOUT).build().ok()?;
    let response = match client
        .post(url)
        .bearer_auth(key)
        .header("X-Title", "Nautilus for Mirror")
        .header("content-type", "application/json")
        .body(phrase_request(&settings.model, answer, language).to_string())
        .send()
        .await
    {
        Ok(response) => response,
        Err(error) => {
            eprintln!("app intelligence: the request did not reach OpenRouter ({error})");
            return None;
        }
    };
    if !response.status().is_success() {
        eprintln!("app intelligence: OpenRouter answered {} for the phrase", response.status());
        return None;
    }
    let phrase = phrase_of(&serde_json::from_str::<Value>(&response.text().await.ok()?).ok()?);
    if phrase.is_none() {
        eprintln!("app intelligence: OpenRouter's answer held no phrase");
    }
    phrase
}

fn settings_path(app: &AppHandle) -> Result<PathBuf, String> {
    let root = app.path().app_data_dir().map_err(|error| format!("Could not resolve app data directory: {error}"))?;
    std::fs::create_dir_all(&root).map_err(|error| format!("Could not create app data directory: {error}"))?;
    Ok(root.join(SETTINGS_FILE))
}

#[tauri::command]
pub(crate) async fn app_intelligence_settings(app: AppHandle) -> Result<AppIntelligenceView, String> {
    Ok(view(read_settings(&settings_path(&app)?)))
}

#[tauri::command]
pub(crate) async fn save_app_intelligence_settings(app: AppHandle, enabled: bool, model: String) -> Result<AppIntelligenceView, String> {
    save_settings(&settings_path(&app)?, enabled, &model)
}

/// The phrase of a finished turn, or nothing: the screen falls back to what it had.
#[tauri::command]
pub(crate) async fn app_turn_phrase(app: AppHandle, answer: String, language: String) -> Result<Option<String>, String> {
    let Ok(path) = settings_path(&app) else { return Ok(None) };
    let settings = read_settings(&path);
    if !settings.enabled {
        return Ok(None);
    }
    eprintln!("app intelligence: asked for a phrase ({} characters of answer)", answer.chars().count());
    let key = crate::openrouter_key::kept_key(&app).ok().flatten();
    Ok(turn_phrase(&settings, key, CHAT_URL, &answer, &language).await)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::{Read, Write};
    use std::net::TcpListener;
    use std::sync::mpsc::Receiver;

    fn scratch(label: &str) -> PathBuf {
        let path = std::env::temp_dir().join(format!("app-intelligence-{label}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&path);
        std::fs::create_dir_all(&path).unwrap();
        path.join(SETTINGS_FILE)
    }

    /// An OpenRouter stand-in that answers each request with `status` and `body` and passes on what it was sent.
    fn openrouter(answers: Vec<(u16, &'static str)>) -> (String, Receiver<String>) {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let url = format!("http://{}/api/v1/chat/completions", listener.local_addr().unwrap());
        let (sent, received) = std::sync::mpsc::channel();
        std::thread::spawn(move || {
            for (status, body) in answers {
                let (mut stream, _) = listener.accept().unwrap();
                stream.set_read_timeout(Some(Duration::from_millis(500))).unwrap();
                let mut request = Vec::new();
                let mut chunk = [0u8; 8192];
                while let Ok(read) = stream.read(&mut chunk) {
                    if read == 0 {
                        break;
                    }
                    request.extend_from_slice(&chunk[..read]);
                    let text = String::from_utf8_lossy(&request);
                    if let Some(split) = text.find("\r\n\r\n") {
                        let length = text.lines().find_map(|line| line.to_ascii_lowercase().strip_prefix("content-length:").map(|value| value.trim().parse::<usize>().unwrap_or(0))).unwrap_or(0);
                        if request.len() >= split + 4 + length {
                            break;
                        }
                    }
                }
                sent.send(String::from_utf8_lossy(&request).to_string()).unwrap();
                write!(stream, "HTTP/1.1 {status} X\r\ncontent-type: application/json\r\ncontent-length: {}\r\nconnection: close\r\n\r\n{body}", body.len()).unwrap();
            }
        });
        (url, received)
    }

    fn run<T>(future: impl std::future::Future<Output = T>) -> T {
        tauri::async_runtime::block_on(future)
    }

    const ANSWERED: &str = r#"{"choices":[{"message":{"content":"\"Corrigiu o parser e rodou a suíte.\"\n"}}]}"#;

    #[test]
    fn with_a_key_it_sends_the_answer_the_model_and_the_language_and_reads_the_phrase() {
        let (url, sent) = openrouter(vec![(200, ANSWERED)]);
        let phrase = run(turn_phrase(&AppIntelligenceSettings::default(), Some("sk-or-test".into()), &url, "I fixed the parser and the suite passes.", "Brazilian Portuguese"));
        assert_eq!(phrase.as_deref(), Some("Corrigiu o parser e rodou a suíte"));
        let request = sent.recv().unwrap();
        assert!(request.to_ascii_lowercase().contains("authorization: bearer sk-or-test"));
        assert!(request.contains(DEFAULT_MODEL));
        assert!(request.contains("I fixed the parser and the suite passes."));
        assert!(request.contains("Write in Brazilian Portuguese"));
    }

    #[test]
    fn nothing_goes_out_with_no_key_with_the_switch_off_or_with_no_answer() {
        // The stand-in listens and would record a request; none reaches it.
        let (url, sent) = openrouter(vec![(200, ANSWERED)]);
        let off = AppIntelligenceSettings { enabled: false, model: default_model() };
        assert_eq!(run(turn_phrase(&AppIntelligenceSettings::default(), None, &url, "Done.", "English")), None);
        assert_eq!(run(turn_phrase(&AppIntelligenceSettings::default(), Some("  ".into()), &url, "Done.", "English")), None);
        assert_eq!(run(turn_phrase(&off, Some("sk-or-test".into()), &url, "Done.", "English")), None);
        assert_eq!(run(turn_phrase(&AppIntelligenceSettings::default(), Some("sk-or-test".into()), &url, "   ", "English")), None);
        assert!(sent.recv_timeout(Duration::from_millis(300)).is_err(), "no request reached OpenRouter");
    }

    #[test]
    fn a_refusal_or_an_answer_it_cannot_read_is_silence() {
        let (url, _sent) = openrouter(vec![(402, r#"{"error":"no credit"}"#), (200, "not json"), (200, r#"{"choices":[]}"#)]);
        for _ in 0..3 {
            assert_eq!(run(turn_phrase(&AppIntelligenceSettings::default(), Some("sk-or-test".into()), &url, "Done.", "English")), None);
        }
    }

    #[test]
    fn the_request_carries_the_final_answer_alone_and_a_long_one_by_its_start_and_end() {
        let request = phrase_request("m/x", "short answer", "English");
        let messages = request["messages"].as_array().unwrap();
        assert_eq!(messages.len(), 2);
        assert_eq!(messages[1]["content"], "short answer");
        let long = format!("{}{}{}", "a".repeat(4000), "b".repeat(4000), "c".repeat(4000));
        let bounded = bounded_answer(&long);
        assert!(bounded.starts_with("aaa") && bounded.ends_with("ccc") && !bounded.contains('b'));
    }

    #[test]
    fn the_instruction_asks_for_the_kind_of_act_so_advice_is_not_told_as_work_done() {
        let request = phrase_request("m/x", "answer", "English");
        let instruction = request["messages"][0]["content"].as_str().unwrap();
        assert!(instruction.contains("only answered, explained, advised"));
        assert!(instruction.contains("never as if the thing advised had been done"));
        assert!(instruction.contains("Write in English"));
        assert_eq!(request["reasoning"]["enabled"], false);
    }

    #[test]
    fn a_phrase_is_one_line_without_quotes_or_period_and_bounded() {
        assert_eq!(phrase_of(&json!({"choices":[{"message":{"content":"\n  “Ran the tests.”\nmore"}}]})).as_deref(), Some("Ran the tests"));
        assert_eq!(phrase_of(&json!({"choices":[{"message":{"content":"  "}}]})), None);
        let long = phrase_of(&json!({"choices":[{"message":{"content":"x".repeat(300)}}]})).unwrap();
        assert_eq!(long.chars().count(), PHRASE_LIMIT);
    }

    #[test]
    fn the_setting_is_on_with_the_default_model_until_changed_and_a_bad_file_reads_as_the_default() {
        let path = scratch("settings");
        assert_eq!(read_settings(&path), AppIntelligenceSettings::default());
        let saved = save_settings(&path, false, "  openai/gpt-5.4-nano ").unwrap();
        assert_eq!((saved.enabled, saved.model.as_str(), saved.default_model.as_str()), (false, "openai/gpt-5.4-nano", DEFAULT_MODEL));
        assert_eq!(read_settings(&path), AppIntelligenceSettings { enabled: false, model: "openai/gpt-5.4-nano".into() });
        assert_eq!(save_settings(&path, true, "").unwrap().model, DEFAULT_MODEL);
        assert!(save_settings(&path, true, "two words").is_err());
        std::fs::write(&path, "nonsense").unwrap();
        assert_eq!(read_settings(&path), AppIntelligenceSettings::default());
    }
}
