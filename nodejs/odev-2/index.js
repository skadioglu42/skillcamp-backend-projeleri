const posts = [
  { title: 'Post 1', description: 'İlk yazı' },
  { title: 'Post 2', description: 'İkinci yazı' },
];

const listPosts = () => posts.forEach(p => console.log(`${p.title} - ${p.description}`));

const addPost = post =>
  new Promise(resolve => {
    setTimeout(() => {
      posts.push(post);
      resolve();
    }, 500);
  });

async function main() {
  listPosts();
  await addPost({ title: 'Post 3', description: 'Yeni yazı' });
  console.log('--- yeni post eklendi ---');
  listPosts();
}

main();
