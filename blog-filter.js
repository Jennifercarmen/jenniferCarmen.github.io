const catalog = document.querySelector('[data-blog-catalog]');

if (catalog) {
  const tools = catalog.querySelector('[data-blog-tools]');
  const search = catalog.querySelector('#article-search');
  const filters = [...catalog.querySelectorAll('[data-blog-topic]')];
  const count = catalog.querySelector('[data-blog-count]');
  const empty = catalog.querySelector('[data-blog-empty]');
  const reset = catalog.querySelector('[data-blog-reset]');

  const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const articles = [...catalog.querySelectorAll('[data-article-topic]')].map((item) => ({
    item,
    topic: item.dataset.articleTopic,
    text: normalize(item.textContent),
  }));

  let topic = '';

  function update() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let matches = 0;

    for (const article of articles) {
      const visible = (!topic || article.topic === topic) && terms.every((term) => article.text.includes(term));
      article.item.hidden = !visible;
      if (visible) matches++;
    }

    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter.dataset.blogTopic === topic));
    }

    count.textContent = matches === 1 ? '1 artículo' : `${matches} artículos`;
    empty.hidden = matches !== 0;
  }

  search.addEventListener('input', update);
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      topic = filter.dataset.blogTopic;
      update();
    });
  }
  reset.addEventListener('click', () => {
    search.value = '';
    topic = '';
    update();
    search.focus();
  });

  tools.hidden = false;
  update();
}
