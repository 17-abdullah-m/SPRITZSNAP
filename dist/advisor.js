(() => {
  const advisor = window.spritzAdvisor;
  if (!advisor) return;

  const widget = document.createElement('aside');
  widget.className = 'advisor';
  widget.setAttribute('aria-label', 'SpritzSnap shopping assistant');
  widget.innerHTML = `
    <section class="advisor-panel" id="advisor-panel" role="dialog" aria-labelledby="advisor-title" hidden>
      <header class="advisor-header">
        <span class="advisor-mark" aria-hidden="true">✳</span>
        <div>
          <h2 id="advisor-title" tabindex="-1">SpritzSnap Advisor</h2>
          <p>Catalog and shopping help</p>
        </div>
        <button class="advisor-close" type="button" aria-label="Close shopping assistant">×</button>
      </header>
      <div class="advisor-log" role="log" aria-label="Conversation" aria-live="polite"></div>
      <div class="advisor-prompts" aria-label="Suggested questions" role="group">
        <button type="button">Small spaces</button>
        <button type="button">Car diffusers</button>
        <button type="button">How do I buy?</button>
      </div>
      <form class="advisor-form">
        <label class="sr-only" for="advisor-question">Ask about a model or shopping</label>
        <input id="advisor-question" type="text" maxlength="240" autocomplete="off" placeholder="Ask about a model or shopping" required>
        <button type="submit">Ask</button>
      </form>
    </section>
    <button class="advisor-launch" type="button" aria-controls="advisor-panel" aria-expanded="false">
      <span aria-hidden="true">✳</span> Ask SpritzSnap
    </button>
  `;
  document.body.append(widget);

  const panel = widget.querySelector('.advisor-panel');
  const title = widget.querySelector('#advisor-title');
  const launch = widget.querySelector('.advisor-launch');
  const close = widget.querySelector('.advisor-close');
  const log = widget.querySelector('.advisor-log');
  const input = widget.querySelector('#advisor-question');
  const form = widget.querySelector('.advisor-form');
  const prompts = widget.querySelector('.advisor-prompts');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

  function addMessage(text, kind, links = []) {
    const message = document.createElement('div');
    const speaker = document.createElement('span');
    const paragraph = document.createElement('p');
    message.className = `advisor-message advisor-${kind}`;
    speaker.className = 'sr-only';
    speaker.textContent = kind === 'visitor' ? 'You: ' : 'SpritzSnap Advisor: ';
    paragraph.textContent = text;
    message.append(speaker, paragraph);
    if (links.length) {
      const actions = document.createElement('ul');
      for (const { label, href } of links) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        item.append(link);
        actions.append(item);
      }
      message.append(actions);
    }
    log.append(message);
    log.scrollTo({ top: log.scrollHeight, behavior: motion.matches ? 'smooth' : 'auto' });
  }

  function say(question) {
    addMessage(question, 'visitor');
    const answer = advisor.reply(question);
    addMessage(answer.text, 'reply', answer.links);
  }

  function showPanel(show) {
    panel.hidden = !show;
    launch.setAttribute('aria-expanded', String(show));
    if (show) {
      title.focus({ preventScroll: true });
    } else {
      launch.focus({ preventScroll: true });
    }
  }

  launch.addEventListener('click', () => showPanel(panel.hidden));
  close.addEventListener('click', () => showPanel(false));
  widget.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.stopPropagation();
      showPanel(false);
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    say(question);
    input.value = '';
  });
  for (const prompt of prompts.querySelectorAll('button')) {
    prompt.addEventListener('click', () => say(prompt.textContent.trim()));
  }
  addMessage('How can I help? Ask for a model by name, tell me where you want to use a diffuser, or ask how to request a quote.', 'reply');
})();
