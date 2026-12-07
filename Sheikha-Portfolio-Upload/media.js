const filters = document.querySelector('.media-filters');
const buttons = [...filters.querySelectorAll('[data-media-filter]')];
const stories = [...document.querySelectorAll('[data-story-category]')];

function filterStories(category) {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.mediaFilter === category));
  }
  for (const story of stories) {
    story.hidden = category !== 'all' && story.dataset.storyCategory !== category;
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => filterStories(button.dataset.mediaFilter));
}
filters.hidden = false;

window.addEventListener('hashchange', () => {
  const story = stories.find(item => '#' + item.id === window.location.hash);
  if (story?.hidden) {
    filterStories('all');
    story.scrollIntoView();
  }
});
