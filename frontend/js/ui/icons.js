// Local SVG symbols work offline and inherit the current foreground colour.
const UI_ICON_MAP = {
  '⚡':'lightning-bolt','🏠':'home','🗺️':'tourist-map','🎯':'goal-target','🎨':'color-picker',
  '👉':'arrow-right','▶':'play','❓':'question-mark','📚':'open-book','📖':'open-book',
  '📥':'download','📤':'upload','🧱':'building-blocks','📦':'building-blocks','🧩':'building-blocks',
  '🔀':'code-branch','📊':'database','🤖':'chatbot','🏪':'storefront','📝':'document','📋':'document',
  '✅':'success','✓':'success','❌':'circle-x','✕':'x','✖':'x','🗑️':'trash-2','🔒':'lock','🔓':'lock-open',
  '🔗':'link','🔌':'link','⚙️':'settings','🔍':'search','☰':'menu','➕':'plus','➖':'minus',
  '↺':'undo-2','⏰':'clock','⏳':'clock','📅':'calendar','📧':'mail','📨':'mail','✉️':'mail',
  '☁️':'cloud','👤':'user','👥':'users','🎓':'graduation-cap','🐞':'bug','🚀':'rocket',
  '✨':'sparkles','🔮':'sparkles','⚠️':'triangle-alert','▫️':'circle','💡':'lightbulb','🌐':'globe',
  '🛠':'settings','✏️':'color-picker','🧪':'goal-target','💬':'chatbot','🔔':'chatbot','💾':'save',
  '📂':'document','📁':'document','📄':'document','🔄':'repeat-2','🔁':'repeat-2','↻':'repeat-2',
  '🧑‍🏫':'graduation-cap','👨‍🏫':'graduation-cap','🧑‍🎓':'graduation-cap','🎉':'sparkles',
  '👋':'user','🧐':'search','🛡️':'shield-check','👁️':'eye','🧠':'chatbot','💻':'settings',
  '⌖':'goal-target','◎':'goal-target','⊕':'plus','⏸':'clock','📎':'link','📍':'tourist-map'
};
function uiIcon(name, size = 18) {
  if (!/^[a-z0-9-]+$/.test(name)) return '';
  return `<svg class="ui-icon" data-icon="${name}" width="${size}" height="${size}" aria-hidden="true" focusable="false"><use href="#wl-icon-${name}"></use></svg>`;
}
function hydrateUiIcons(root) {
  if (!root || root.nodeType !== 1 || root.closest('svg,script,style,textarea,select,pre,code,[data-preserve-emoji],.font-mono-code,[contenteditable]')) return;
  const matcher = new RegExp(Object.keys(UI_ICON_MAP).sort((a,b) => b.length-a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gu');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  texts.forEach(text => {
    if (text.parentElement.closest('svg,script,style,textarea,select,pre,code,[data-preserve-emoji],.font-mono-code,[contenteditable]')) return;
    const value = text.nodeValue;
    matcher.lastIndex = 0;
    if (!matcher.test(value)) return;
    matcher.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let start = 0;
    for (const match of value.matchAll(matcher)) {
      fragment.append(document.createTextNode(value.slice(start, match.index)));
      const wrapper = document.createElement('span');
      wrapper.className = 'ui-icon-wrap';
      wrapper.innerHTML = uiIcon(UI_ICON_MAP[match[0]]);
      fragment.append(wrapper);
      start = match.index + match[0].length;
    }
    fragment.append(document.createTextNode(value.slice(start)));
    const button = text.parentElement.closest('button');
    if (button && !button.getAttribute('aria-label') && !button.textContent.replace(matcher, '').trim()) {
      button.setAttribute('aria-label', button.getAttribute('title') || button.getAttribute('data-tip')?.split('\n')[0] || 'เครื่องมือ');
    }
    text.replaceWith(fragment);
  });
}
window.addEventListener('DOMContentLoaded', () => {
  const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sprite.id = 'workflow-icon-symbols';
  sprite.setAttribute('aria-hidden', 'true');
  sprite.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  sprite.innerHTML = window.WORKFLOW_ICON_SYMBOLS;
  document.body.prepend(sprite);
  hydrateUiIcons(document.body);
  const observer = new MutationObserver(records => {
    const roots = new Set();
    for (const record of records) {
      if (record.type === 'characterData') roots.add(record.target.parentElement);
      else for (const node of record.addedNodes) {
        if (node.nodeType === 1 && !node.matches('svg,.ui-icon-wrap')) roots.add(node);
        else if (node.nodeType === 3 && node.parentElement && !node.parentElement.matches('.ui-icon-wrap')) roots.add(node.parentElement);
      }
    }
    roots.forEach(hydrateUiIcons);
  });
  observer.observe(document.body, {childList:true, subtree:true, characterData:true});
});
