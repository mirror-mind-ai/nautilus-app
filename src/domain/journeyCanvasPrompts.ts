/**
 * CR112: the prompts the Canvas surface pre-fills into the composer. They are the part of this
 * feature that carries its value, so they are pure functions with their own tests rather than
 * strings buried in a component.
 *
 * The Journey's agent cannot read this repository and does not know what the Canvas tab is, so
 * every prompt is self-contained.
 *
 * Nothing here runs an agent. The composer receives text and the Navigator decides.
 */

import { CANVAS_FILE_NAME, CANVAS_HTML_FILE_NAME, CANVAS_INSTRUCTIONS_FILE_NAME } from "./journeyCanvas";
import { CANVAS_THEME_VARIABLES, type CanvasTheme } from "./journeyCanvasHtml";
import type { JourneyLanguage } from "./journeyLanguages";
import { appTextLanguage } from "./journeyWorkingAgreement";

/** A long description must not be able to push the prohibitions down the prompt. */
export const CANVAS_BRIEFING_EXCERPT_MAX_CHARS = 600;

/**
 * These prompts are written in English, which pulls an agent towards answering in English even
 * when every document it just read is in another language, so the rule has to be explicit.
 *
 * The Journey's own description is the anchor because it is the one thing that always exists.
 * Measured on the registry: 4 of 21 Journeys carried a `JOURNEY.md` while every Journey carried a
 * description. CR105 measured that the briefing never reaches a Desktop turn, so the agent cannot
 * read it and the app has to carry it in.
 */
function languageRule(briefing?: string, language?: JourneyLanguage): string {
  if (language) return keptLanguageRule(language);
  const trimmed = briefing?.trim();
  if (!trimmed) {
    return `Language. Write everything in the language this Journey's own documents are written
in, not in the language of this request. Do not translate anything into English. If the Journey's
documents are in Portuguese, so is everything you write.`;
  }
  const excerpt = trimmed.length > CANVAS_BRIEFING_EXCERPT_MAX_CHARS
    ? `${trimmed.slice(0, CANVAS_BRIEFING_EXCERPT_MAX_CHARS)}…`
    : trimmed;
  return `Language. This Journey describes itself like this:

> ${excerpt}

Write everything in the language of that description and of this Journey's own documents, not in
the language of this request. Do not translate anything into English.`;
}

/**
 * CV-017.DS-003.TS-3: a Journey whose language the app keeps (TS-2) is named, so no excerpt has to stand
 * in for it. The rest of the message stays in English, which is why the files are named here as well.
 */
function keptLanguageRule(language: JourneyLanguage): string {
  const rule = `Language. This Journey's language is ${language.name} (\`${language.code}\`). Write everything in it,
\`${CANVAS_FILE_NAME}\` and \`${CANVAS_INSTRUCTIONS_FILE_NAME}\` included, whatever the language of this message.`;
  return language.code === "en" ? rule : `${rule} Do not
translate anything into English.`;
}

/**
 * What survived the pivot. These were never rules about workflow; they are rules about not
 * fabricating fact. The exploration proved the risk on itself twice, reading a monthly cadence
 * off a directory tree and misreading a closed cycle.
 *
 * `ArtifactMarkdown` renders headings of levels one to three, lists, tables, fenced code,
 * blockquotes and inline strong, emphasis and code. It renders no links at all, so link syntax
 * would survive as literal text on the surface.
 */
const drawingRulesEn = `How to draw:

- Replace ${CANVAS_FILE_NAME} entirely each time. It is derived and disposable. Never let it be
the only witness to a fact, and never record state by editing it. If something changed, the place
to change it is the file that holds it.
- Draw only from this Journey's current files. Do not draw from our conversation, from your memory
of earlier sessions, or from old transport files.
- Do not infer anything from the shape of the directory tree. Folder names and counts suggest
patterns that are frequently wrong.
- A wrong canvas is worse than no canvas, because I will trust it. If you cannot tell what is
true, say so instead of drawing it.
- Use only: headings of level one to three, bullet and numbered lists, tables, fenced code,
blockquotes, and inline bold, italic and code. Do not use links of any kind; they will render as
literal text.
- Do not change anything else in this Journey.`;

/**
 * CR343: the form of the drawing. The Canvas tab renders no image, SVG, HTML or link, so a graphic
 * drawing here is made of tables, bars of block characters in a fenced code block and state marks, and
 * the prompt says so, or the agent would draw what the tab cannot show.
 */
const dashboardFormEn = `Form: a dashboard, not a document.

- Draw to be seen at a glance. Start with what has a shape: numbers, proportions, states, dates, stages. Show them as short tables, as bars made of blocks (\`█████░░░░░\`) inside a fenced code block, and as state marks (🟢 🟡 🔴 ✅ ⏳) with a word beside each, never colour alone.
- Group into panels: a short heading and, under it, the table or the bar. One idea per panel.
- Prefer numbers and marks to sentences. Where there is a sentence, make it one line.
- The text that matters and does not fit a mark or a number (decisions, risks, what depends on me) comes at the end, after the panels, short.
- The tab shows only headings, lists, tables, fenced code, blockquotes, and inline bold, italic and code. Images, SVG, HTML and links do not appear: do not use them.`;

const drawingRules = `${dashboardFormEn}

${drawingRulesEn}`;

/** CR343: the same prompts written by hand for a Journey whose language is Brazilian Portuguese. */
const dashboardFormPt = `Forma: um painel, não um documento.

- Desenhe para ser visto de relance. Comece pelo que tem forma: números, proporções, estados, prazos, etapas. Mostre-os em tabelas curtas, em barras feitas de blocos (\`█████░░░░░\`) dentro de um bloco de código, e em marcas de estado (🟢 🟡 🔴 ✅ ⏳) com uma palavra ao lado, nunca só a cor.
- Agrupe em painéis: um título curto e, abaixo, a tabela ou a barra. Uma ideia por painel.
- Prefira números e marcas a frases. Onde houver frase, que seja de uma linha.
- O texto que importa e não cabe numa marca ou num número (decisões, riscos, o que depende de mim) vem no fim, depois dos painéis, curto.
- A aba só mostra títulos, listas, tabelas, código em bloco, citações e negrito, itálico e código em linha. Imagens, SVG, HTML e links não aparecem: não os use.`;

const drawingRulesPt = `Como desenhar:

- Substitua o \`${CANVAS_FILE_NAME}\` por inteiro a cada vez. Ele é derivado e descartável. Nunca deixe que ele seja a única testemunha de um fato, e nunca registre estado editando-o. Se algo mudou, o lugar de mudar é o arquivo que o guarda.
- Desenhe só a partir dos arquivos atuais desta Journey. Não desenhe a partir da nossa conversa, da sua memória de sessões anteriores nem de arquivos de transporte antigos.
- Não infira nada pela forma da árvore de pastas. Nomes e contagens de pastas sugerem padrões que muitas vezes estão errados.
- Um canvas errado é pior que nenhum canvas, porque eu vou confiar nele. Se você não sabe o que é verdade, diga isso em vez de desenhar.
- Use apenas: títulos de nível um a três, listas com marcadores e numeradas, tabelas, código em bloco, citações, e negrito, itálico e código em linha. Não use links de nenhum tipo; eles aparecem como texto literal.
- Não altere mais nada nesta Journey.`;

/**
 * CR396: what the composing surface knows that the agent cannot see: the theme the canvas is shown
 * in, and which of the two canvas files is drawn now.
 */
export type CanvasPromptOptions = {
  theme?: Pick<CanvasTheme, "family" | "label">;
  drawnFile?: string;
};

/**
 * The agent knows the theme, and how an HTML canvas is drawn so that it follows it. With `record` (the
 * teaching message, CR397) the convention is taught even when no theme is known, and the agent is asked
 * to keep it in the standing instructions, so a redraw asked without this message follows it too.
 */
function themeParagraph(theme: CanvasPromptOptions["theme"], portuguese: boolean, record = false): string {
  if (!theme && !record) return "";
  const variables = CANVAS_THEME_VARIABLES.map((name) => `\`${name}\``).join(", ");
  if (portuguese) {
    const themePart = theme
      ? `Tema. O app mostra o canvas no tema ${theme.label}, um tema ${theme.family === "light" ? "claro" : "escuro"}, e a pessoa pode trocá-lo a qualquer momento. Um canvas em Markdown segue o tema sozinho.\n\n`
      : "";
    const recordPart = record
      ? ` Registre essa convenção também no \`${CANVAS_INSTRUCTIONS_FILE_NAME}\`, em uma ou duas linhas, para que um redesenho pedido sem esta mensagem a siga.`
      : "";
    return `

${themePart}${record ? `O formato HTML é um arquivo chamado exatamente \`${CANVAS_HTML_FILE_NAME}\`, na raiz desta Journey.` : `O canvas também pode ser mantido em HTML, num arquivo chamado exatamente \`${CANVAS_HTML_FILE_NAME}\`, na raiz desta Journey.`} Quando esse arquivo existe, a aba Canvas o mostra no lugar do \`${CANVAS_FILE_NAME}\`, num quadro isolado: nenhum script roda, nada vem da rede além de imagens (https: ou data:), estilos valem só num elemento \`<style>\` ou em atributos \`style\`, e os links abrem no navegador da pessoa. Escreva as cores com as variáveis do tema do app, cada uma com um valor de reserva para quando o arquivo for aberto num navegador (\`var(--mirror-text, #222)\`): ${variables}. Deixe o fundo da página transparente, para que apareça o do próprio app.${recordPart}`;
  }
  const themePart = theme
    ? `Theme. The app shows the canvas in its ${theme.label} theme, a ${theme.family} theme, and the person
may change it at any time. A Markdown canvas follows the theme by itself.

`
    : "";
  const recordPart = record
    ? ` Record this convention in ${CANVAS_INSTRUCTIONS_FILE_NAME} too, in a line or two, so a redraw
asked without this message follows it.`
    : "";
  return `

${themePart}${record ? `The HTML format is a file named exactly ${CANVAS_HTML_FILE_NAME} at the root of this Journey.` : `The canvas may also be kept in HTML, in a file named exactly ${CANVAS_HTML_FILE_NAME} at the root of
this Journey.`} When that file exists the Canvas tab shows it in place of ${CANVAS_FILE_NAME}, inside an
isolated frame: no script runs, nothing is loaded from the network except images (https: or data:),
styles apply only from a \`<style>\` element or \`style\` attributes, and links open in the person's
browser. Write its colours with the app's theme variables, each with a fallback for when the file is
opened in a browser (\`var(--mirror-text, #222)\`): ${variables}. Leave the page background
transparent, so the app's own shows through.${recordPart}`;
}

/** Drops the bullet that starts with `prefix`, however many lines it wraps over. */
function withoutBullet(text: string, prefix: string): string {
  return text.split(/\n(?=- )/).filter((block) => !block.startsWith(`- ${prefix}`)).join("\n");
}

/**
 * CR396: redrawing `canvas.html` keeps the form and the rules about fact, names the HTML file, and
 * drops the two bullets that only hold for Markdown (what the tab renders, and no links).
 */
function htmlRules(portuguese: boolean): string {
  const form = portuguese ? withoutBullet(dashboardFormPt, "A aba só mostra") : withoutBullet(dashboardFormEn, "The tab shows only");
  const rules = portuguese ? withoutBullet(drawingRulesPt, "Use apenas") : withoutBullet(drawingRulesEn, "Use only");
  return `${form}

${rules.split(CANVAS_FILE_NAME).join(CANVAS_HTML_FILE_NAME)}`;
}

function isPortuguese(language: JourneyLanguage | undefined): boolean {
  return language !== undefined && appTextLanguage(language) === "pt-BR";
}

export function composeCanvasTeachingPrompt(journeyName: string, briefing?: string, language?: JourneyLanguage, options: CanvasPromptOptions = {}): string {
  if (isPortuguese(language)) {
    return `Quero que esta Journey, ${journeyName}, mantenha um desenho durável do que acontece nela, na raiz desta Journey, num arquivo chamado exatamente \`${CANVAS_HTML_FILE_NAME}\` ou \`${CANVAS_FILE_NAME}\`. O Nautilus mostra o desenho numa aba Canvas, o \`${CANVAS_HTML_FILE_NAME}\` no lugar do \`${CANVAS_FILE_NAME}\` quando os dois existem. O HTML é o formato mais rico, com cor, layout, gráficos e imagens que acompanham o tema do app; o Markdown é o formato simples. O app não dá sentido algum ao que você desenha ali: a forma é para nós dois decidirmos, não para o app.

Esta mensagem pode ser enviada de novo, seja qual for o estado desta Journey. Primeiro, leia o que já existe na raiz dela: \`${CANVAS_FILE_NAME}\`, \`${CANVAS_HTML_FILE_NAME}\` e \`${CANVAS_INSTRUCTIONS_FILE_NAME}\`. Depois mude só a diferença entre o que você encontrar e o que peço abaixo: deixe o que já cumpre o pedido, acrescente o que falta, mantenha cada palavra minha e não mova nem apague nada. Se nada faltar, não mude nada e diga-me isso.

Se ainda não há desenho, antes de desenhar qualquer coisa, proponha-me o que deve entrar, dizendo o que você acha que cabe ali a partir do que esta Journey realmente guarda. Pense o desenho como um painel (dashboard): o que dá para ver de relance, em números, barras, marcas de estado e tabelas curtas. Proponha o \`${CANVAS_HTML_FILE_NAME}\` como formato, e o \`${CANVAS_FILE_NAME}\` só se um desenho simples servir melhor. Pergunte-me o que mais deve entrar. Depois desenhe a primeira versão no formato que combinarmos. Se já existe um desenho, não o redesenhe a partir desta mensagem e não converta o \`${CANVAS_FILE_NAME}\` em \`${CANVAS_HTML_FILE_NAME}\` por conta própria: se achar que o HTML serviria melhor, diga isso e pergunte-me.

A partir daí, mantenha a prática. Quando eu pedir o estado desta Journey, ou quando você acabar de mudar algo que o desenho mostra, redesenhe o arquivo do canvas em vez de responder só na conversa.

Registre essa prática num arquivo chamado exatamente \`${CANVAS_INSTRUCTIONS_FILE_NAME}\`, também na raiz desta Journey, para que ela sobreviva a esta sessão. Se ele não existir, crie-o; se ele já existe, mantenha o texto dele e acrescente só o que lhe falta. Mantenha-o curto: o que desenhar e quando redesenhar, e qual dos dois arquivos é o canvas. É uma nota permanente para você mesmo, não uma especificação de layout, e prefiro que continue com poucos parágrafos a que vire um documento.

Nada carrega esse arquivo automaticamente. Ele é lido quando eu peço um redesenho pela aba Canvas, que o nomeia para você, ou quando eu o indico. Lembrar você de quando redesenhar é trabalho meu, não do app. Diga-me onde o escreveu e o que deixou como estava, para eu saber onde editá-lo depois.

${themeParagraph(options.theme, true, true).trimStart()}

Se você desenhar o \`${CANVAS_HTML_FILE_NAME}\`:

${htmlRules(true)}

Se você desenhar o \`${CANVAS_FILE_NAME}\`:

${dashboardFormPt}

${drawingRulesPt}`;
  }
  return `I want this Journey, ${journeyName}, to keep a durable drawing of what is happening in
it, at the root of this Journey, in a file named exactly ${CANVAS_HTML_FILE_NAME} or ${CANVAS_FILE_NAME}.
Nautilus renders it in a Canvas tab, ${CANVAS_HTML_FILE_NAME} in place of ${CANVAS_FILE_NAME} when both exist. HTML is the richer format,
with colour, layout, charts and images that follow the app's theme; Markdown is the simple one. The app
assigns no meaning to what you draw there: the shape is for you and me to decide, not for the app.

This message is safe to send again, whatever this Journey holds now. First read what exists at its
root: ${CANVAS_FILE_NAME}, ${CANVAS_HTML_FILE_NAME} and ${CANVAS_INSTRUCTIONS_FILE_NAME}. Then change only the difference between what you
find and what I ask below: leave what already meets it, add what is missing, keep every word that is
mine, and move and delete nothing. If nothing is missing, change nothing and tell me so.

If there is no drawing yet: before drawing anything, propose to me what belongs on it, saying what you think belongs there based
on what this Journey actually holds. Think of the drawing as a dashboard: what can be seen at a
glance, in numbers, bars, state marks and short tables. Propose ${CANVAS_HTML_FILE_NAME} as its format, and ${CANVAS_FILE_NAME}
only if a simple drawing suits it better. Ask me what else belongs. Then draw the first version in
the format we agree on. If a drawing already exists, do not redraw it from this message, and do not convert ${CANVAS_FILE_NAME} into
${CANVAS_HTML_FILE_NAME} on your own: if you think HTML would serve it better, say so and ask me.

From then on, keep the practice. When I ask for the state of this Journey, or when you have just
changed something the drawing shows, redraw the canvas file instead of answering only in the
conversation.

Record that practice in a file named exactly ${CANVAS_INSTRUCTIONS_FILE_NAME}, also at the root of
this Journey, so it survives this session. If it does not exist, create it; if it exists, keep its text and
add only what it lacks. Keep it short: what to draw and when to redraw, and which of the two files is the canvas. It is a
standing note to yourself, not a specification of layout, and I would rather it stayed a few
paragraphs than grew into a document.

Nothing loads that file automatically, so it is read when I ask for a redraw from the Canvas tab,
which names it for you, or when I point you at it myself. Keeping you aware of when to redraw is my
job, not the app's. Tell me where you wrote it and what you left as it was, so I know where to edit it later.

${themeParagraph(options.theme, false, true).trimStart()}

If you draw ${CANVAS_HTML_FILE_NAME}:

${htmlRules(false)}

If you draw ${CANVAS_FILE_NAME}:

${drawingRules}

${languageRule(briefing, language)}`;
}

export function composeCanvasRedrawPrompt(journeyName: string, briefing?: string, language?: JourneyLanguage, options: CanvasPromptOptions = {}): string {
  // CR396: the file drawn now is the one to rewrite; redrawing canvas.md under an HTML canvas would change nothing seen.
  const html = options.drawnFile === CANVAS_HTML_FILE_NAME;
  const file = html ? CANVAS_HTML_FILE_NAME : CANVAS_FILE_NAME;
  if (isPortuguese(language)) {
    return `Redesenhe o canvas desta Journey, ${journeyName}.

Leia o \`${CANVAS_INSTRUCTIONS_FILE_NAME}\` na raiz desta Journey e siga-o. Depois reescreva o \`${file}\` inteiro, a partir dos arquivos atuais desta Journey.

Se o \`${CANVAS_INSTRUCTIONS_FILE_NAME}\` não existir, não adivinhe o que o desenho deve conter. Diga-me que ele falta, desenhe a partir do que o \`${file}\` já mostra, se ele existir, e pergunte-me o que deve entrar.

${html ? htmlRules(true) : `${dashboardFormPt}

${drawingRulesPt}`}${themeParagraph(options.theme, true)}`;
  }
  return `Please redraw the canvas for this Journey, ${journeyName}.

Read ${CANVAS_INSTRUCTIONS_FILE_NAME} at the root of this Journey and follow it. Then rewrite
${file} entirely, from this Journey's current files.

If ${CANVAS_INSTRUCTIONS_FILE_NAME} does not exist, do not guess at what the drawing should hold.
Tell me it is missing, draw from what ${file} already shows if it exists, and ask me
what belongs there.

${html ? htmlRules(false) : drawingRules}

${languageRule(briefing, language)}${themeParagraph(options.theme, false)}`;
}
