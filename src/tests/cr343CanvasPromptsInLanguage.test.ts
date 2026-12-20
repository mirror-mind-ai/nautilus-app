import { describe, expect, it } from "vitest";
import { composeCanvasRedrawPrompt, composeCanvasTeachingPrompt } from "../domain/journeyCanvasPrompts";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";

// CR343: the canvas prompts in the Journey's language, written by hand, with no instruction about the
// language, and as a dashboard. The Portuguese text below is the one the Navigator approved on 2026-12-07:
// a change to its words is a change to this test. Paragraphs are joined by a blank line.
const PORTUGUESE = journeyLanguageByCode("pt-BR")!;
const SPANISH = journeyLanguageByCode("es")!;

const PT_TEACHING = [
  "Quero que esta Journey, Diário de leitura, mantenha um desenho durável do que acontece nela, na raiz desta Journey, num arquivo chamado exatamente `canvas.html` ou `canvas.md`. O Nautilus mostra o desenho numa aba Canvas, o `canvas.html` no lugar do `canvas.md` quando os dois existem. O HTML é o formato mais rico, com cor, layout, gráficos e imagens que acompanham o tema do app; o Markdown é o formato simples. O app não dá sentido algum ao que você desenha ali: a forma é para nós dois decidirmos, não para o app.",
  "Esta mensagem pode ser enviada de novo, seja qual for o estado desta Journey. Primeiro, leia o que já existe na raiz dela: `canvas.md`, `canvas.html` e `canvas-instructions.md`. Depois mude só a diferença entre o que você encontrar e o que peço abaixo: deixe o que já cumpre o pedido, acrescente o que falta, mantenha cada palavra minha e não mova nem apague nada. Se nada faltar, não mude nada e diga-me isso.",
  "Se ainda não há desenho, antes de desenhar qualquer coisa, proponha-me o que deve entrar, dizendo o que você acha que cabe ali a partir do que esta Journey realmente guarda. Pense o desenho como um painel (dashboard): o que dá para ver de relance, em números, barras, marcas de estado e tabelas curtas. Proponha o `canvas.html` como formato, e o `canvas.md` só se um desenho simples servir melhor. Pergunte-me o que mais deve entrar. Depois desenhe a primeira versão no formato que combinarmos. Se já existe um desenho, não o redesenhe a partir desta mensagem e não converta o `canvas.md` em `canvas.html` por conta própria: se achar que o HTML serviria melhor, diga isso e pergunte-me.",
  "A partir daí, mantenha a prática. Quando eu pedir o estado desta Journey, ou quando você acabar de mudar algo que o desenho mostra, redesenhe o arquivo do canvas em vez de responder só na conversa.",
  "Registre essa prática num arquivo chamado exatamente `canvas-instructions.md`, também na raiz desta Journey, para que ela sobreviva a esta sessão. Se ele não existir, crie-o; se ele já existe, mantenha o texto dele e acrescente só o que lhe falta. Mantenha-o curto: o que desenhar e quando redesenhar, e qual dos dois arquivos é o canvas. É uma nota permanente para você mesmo, não uma especificação de layout, e prefiro que continue com poucos parágrafos a que vire um documento.",
  "Nada carrega esse arquivo automaticamente. Ele é lido quando eu peço um redesenho pela aba Canvas, que o nomeia para você, ou quando eu o indico. Lembrar você de quando redesenhar é trabalho meu, não do app. Diga-me onde o escreveu e o que deixou como estava, para eu saber onde editá-lo depois.",
  "O formato HTML é um arquivo chamado exatamente `canvas.html`, na raiz desta Journey. Quando esse arquivo existe, a aba Canvas o mostra no lugar do `canvas.md`, num quadro isolado: nenhum script roda, nada vem da rede além de imagens (https: ou data:), estilos valem só num elemento `<style>` ou em atributos `style`, e os links abrem no navegador da pessoa. Escreva as cores com as variáveis do tema do app, cada uma com um valor de reserva para quando o arquivo for aberto num navegador (`var(--mirror-text, #222)`): `--mirror-background`, `--mirror-surface`, `--mirror-text`, `--mirror-muted`, `--mirror-accent`, `--mirror-border`. Deixe o fundo da página transparente, para que apareça o do próprio app. Registre essa convenção também no `canvas-instructions.md`, em uma ou duas linhas, para que um redesenho pedido sem esta mensagem a siga.",
  "Se você desenhar o `canvas.html`:",
  "Forma: um painel, não um documento.",
  "- Desenhe para ser visto de relance. Comece pelo que tem forma: números, proporções, estados, prazos, etapas. Mostre-os em tabelas curtas, em barras feitas de blocos (`█████░░░░░`) dentro de um bloco de código, e em marcas de estado (🟢 🟡 🔴 ✅ ⏳) com uma palavra ao lado, nunca só a cor.\n- Agrupe em painéis: um título curto e, abaixo, a tabela ou a barra. Uma ideia por painel.\n- Prefira números e marcas a frases. Onde houver frase, que seja de uma linha.\n- O texto que importa e não cabe numa marca ou num número (decisões, riscos, o que depende de mim) vem no fim, depois dos painéis, curto.",
  "Como desenhar:",
  "- Substitua o `canvas.html` por inteiro a cada vez. Ele é derivado e descartável. Nunca deixe que ele seja a única testemunha de um fato, e nunca registre estado editando-o. Se algo mudou, o lugar de mudar é o arquivo que o guarda.\n- Desenhe só a partir dos arquivos atuais desta Journey. Não desenhe a partir da nossa conversa, da sua memória de sessões anteriores nem de arquivos de transporte antigos.\n- Não infira nada pela forma da árvore de pastas. Nomes e contagens de pastas sugerem padrões que muitas vezes estão errados.\n- Um canvas errado é pior que nenhum canvas, porque eu vou confiar nele. Se você não sabe o que é verdade, diga isso em vez de desenhar.\n- Não altere mais nada nesta Journey.",
  "Se você desenhar o `canvas.md`:",
  "Forma: um painel, não um documento.",
  "- Desenhe para ser visto de relance. Comece pelo que tem forma: números, proporções, estados, prazos, etapas. Mostre-os em tabelas curtas, em barras feitas de blocos (`█████░░░░░`) dentro de um bloco de código, e em marcas de estado (🟢 🟡 🔴 ✅ ⏳) com uma palavra ao lado, nunca só a cor.\n- Agrupe em painéis: um título curto e, abaixo, a tabela ou a barra. Uma ideia por painel.\n- Prefira números e marcas a frases. Onde houver frase, que seja de uma linha.\n- O texto que importa e não cabe numa marca ou num número (decisões, riscos, o que depende de mim) vem no fim, depois dos painéis, curto.\n- A aba só mostra títulos, listas, tabelas, código em bloco, citações e negrito, itálico e código em linha. Imagens, SVG, HTML e links não aparecem: não os use.",
  "Como desenhar:",
  "- Substitua o `canvas.md` por inteiro a cada vez. Ele é derivado e descartável. Nunca deixe que ele seja a única testemunha de um fato, e nunca registre estado editando-o. Se algo mudou, o lugar de mudar é o arquivo que o guarda.\n- Desenhe só a partir dos arquivos atuais desta Journey. Não desenhe a partir da nossa conversa, da sua memória de sessões anteriores nem de arquivos de transporte antigos.\n- Não infira nada pela forma da árvore de pastas. Nomes e contagens de pastas sugerem padrões que muitas vezes estão errados.\n- Um canvas errado é pior que nenhum canvas, porque eu vou confiar nele. Se você não sabe o que é verdade, diga isso em vez de desenhar.\n- Use apenas: títulos de nível um a três, listas com marcadores e numeradas, tabelas, código em bloco, citações, e negrito, itálico e código em linha. Não use links de nenhum tipo; eles aparecem como texto literal.\n- Não altere mais nada nesta Journey.",
].join("\n\n");

const PT_REDRAW = [
  "Redesenhe o canvas desta Journey, Diário de leitura.",
  "Leia o `canvas-instructions.md` na raiz desta Journey e siga-o. Depois reescreva o `canvas.md` inteiro, a partir dos arquivos atuais desta Journey.",
  "Se o `canvas-instructions.md` não existir, não adivinhe o que o desenho deve conter. Diga-me que ele falta, desenhe a partir do que o `canvas.md` já mostra, se ele existir, e pergunte-me o que deve entrar.",
  "Forma: um painel, não um documento.",
  "- Desenhe para ser visto de relance. Comece pelo que tem forma: números, proporções, estados, prazos, etapas. Mostre-os em tabelas curtas, em barras feitas de blocos (`█████░░░░░`) dentro de um bloco de código, e em marcas de estado (🟢 🟡 🔴 ✅ ⏳) com uma palavra ao lado, nunca só a cor.\n- Agrupe em painéis: um título curto e, abaixo, a tabela ou a barra. Uma ideia por painel.\n- Prefira números e marcas a frases. Onde houver frase, que seja de uma linha.\n- O texto que importa e não cabe numa marca ou num número (decisões, riscos, o que depende de mim) vem no fim, depois dos painéis, curto.\n- A aba só mostra títulos, listas, tabelas, código em bloco, citações e negrito, itálico e código em linha. Imagens, SVG, HTML e links não aparecem: não os use.",
  "Como desenhar:",
  "- Substitua o `canvas.md` por inteiro a cada vez. Ele é derivado e descartável. Nunca deixe que ele seja a única testemunha de um fato, e nunca registre estado editando-o. Se algo mudou, o lugar de mudar é o arquivo que o guarda.\n- Desenhe só a partir dos arquivos atuais desta Journey. Não desenhe a partir da nossa conversa, da sua memória de sessões anteriores nem de arquivos de transporte antigos.\n- Não infira nada pela forma da árvore de pastas. Nomes e contagens de pastas sugerem padrões que muitas vezes estão errados.\n- Um canvas errado é pior que nenhum canvas, porque eu vou confiar nele. Se você não sabe o que é verdade, diga isso em vez de desenhar.\n- Use apenas: títulos de nível um a três, listas com marcadores e numeradas, tabelas, código em bloco, citações, e negrito, itálico e código em linha. Não use links de nenhum tipo; eles aparecem como texto literal.\n- Não altere mais nada nesta Journey.",
].join("\n\n");

describe("CR343: the prompts for a Brazilian Portuguese Journey", () => {
  it("are the approved text, whole", () => {
    expect(composeCanvasTeachingPrompt("Diário de leitura", undefined, PORTUGUESE)).toBe(PT_TEACHING);
    expect(composeCanvasRedrawPrompt("Diário de leitura", undefined, PORTUGUESE)).toBe(PT_REDRAW);
  });

  it("carry no paragraph about the language, and take no excerpt of the description in its place", () => {
    for (const prompt of [
      composeCanvasTeachingPrompt("Diário de leitura", "Livros do curso.", PORTUGUESE),
      composeCanvasRedrawPrompt("Diário de leitura", "Livros do curso.", PORTUGUESE),
    ]) {
      expect(prompt).not.toContain("Language.");
      expect(prompt).not.toContain("Livros do curso.");
      expect(prompt).not.toMatch(/translate/i);
    }
  });
});

describe("CR343: the other prompts", () => {
  const en = {
    teaching: composeCanvasTeachingPrompt("Reading List", undefined, ENGLISH),
    redraw: composeCanvasRedrawPrompt("Reading List", undefined, ENGLISH),
  };
  it("name the language the app keeps, in English, for a language it has no text for", () => {
    for (const prompt of [composeCanvasTeachingPrompt("Diario", undefined, SPANISH), composeCanvasRedrawPrompt("Diario", undefined, SPANISH)]) {
      expect(prompt).toContain("Language. This Journey's language is Spanish (`es`).");
      expect(prompt.startsWith("I want this Journey") || prompt.startsWith("Please redraw")).toBe(true);
    }
  });

  it("keep the English text, with the rule, for an English Journey", () => {
    expect(en.teaching.startsWith("I want this Journey, Reading List,")).toBe(true);
    expect(en.redraw.startsWith("Please redraw the canvas for this Journey, Reading List.")).toBe(true);
    expect(en.teaching).toContain("Language. This Journey's language is English (`en`).");
  });
});

describe("CR343: neither prompt, in any language, mentions JOURNEY.md", () => {
  it("says the root of the Journey and nothing about the stale file", () => {
    for (const language of [undefined, ENGLISH, PORTUGUESE, SPANISH]) {
      for (const prompt of [composeCanvasTeachingPrompt("J", "Brief.", language), composeCanvasRedrawPrompt("J", "Brief.", language)]) {
        expect(prompt).not.toContain("JOURNEY.md");
      }
    }
  });
});

describe("CR343: both prompts ask for a dashboard, with the text that matters last", () => {
  const flat = (text: string) => text.replace(/\s+/g, " ");
  it("in English", () => {
    for (const prompt of [composeCanvasTeachingPrompt("J", "Brief."), composeCanvasRedrawPrompt("J", "Brief."), composeCanvasRedrawPrompt("J", undefined, SPANISH)]) {
      expect(flat(prompt)).toContain("Form: a dashboard, not a document.");
      expect(flat(prompt)).toContain("bars made of blocks (`█████░░░░░`) inside a fenced code block");
      expect(flat(prompt)).toContain("comes at the end, after the panels, short");
      expect(flat(prompt)).toContain("Images, SVG, HTML and links do not appear: do not use them.");
    }
    expect(flat(composeCanvasTeachingPrompt("J", "Brief."))).toContain("Think of the drawing as a dashboard");
  });

  it("sit before the rules of how to draw, so the rules stay the end of the form", () => {
    const prompt = composeCanvasRedrawPrompt("J", "Brief.");
    expect(prompt.indexOf("Form: a dashboard")).toBeLessThan(prompt.indexOf("How to draw:"));
  });
});
