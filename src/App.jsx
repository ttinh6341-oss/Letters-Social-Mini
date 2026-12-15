import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import NewsFeed from './components/NewsFeed.jsx'
import Footer from './components/Footer.jsx'
import { initialPosts } from './data/posts.js'

function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [showFeed, setShowFeed] = useState(true)
  console.log('Render App')

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id && !post.isLiked
          ? { ...post, likes: post.likes + 1, isLiked: true }
          : post,
      ),
    )
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`
  }, [posts.length])

  return (
    <>
      <Header />
      <main className="page">
        <button type="button" onClick={() => setShowFeed((prev) => !prev)}>
          {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
        </button>
        {showFeed && <NewsFeed posts={posts} onLike={handleLike} />}
      </main>
      <Footer />
    </>
  )
}

export default App
