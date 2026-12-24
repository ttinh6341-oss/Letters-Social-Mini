import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import NewsFeed from './components/NewsFeed.jsx'
import Footer from './components/Footer.jsx'
import { initialPosts } from './data/posts.js'
import { getPosts, sendPost } from './services/postService.js'

const PEOPLE = [
  { name: 'Lê Văn Huy', avatar: 'https://i.pravatar.cc/96?img=12', note: '2 lượt thân' },
  { name: 'Phạm Thị Lan', avatar: 'https://i.pravatar.cc/96?img=47', note: '5 lượt luận' },
  { name: 'Nguyễn Minh Anh', avatar: 'https://i.pravatar.cc/96?img=32', note: '4 lượt luận' },
]
const TOPICS = ['#React', '#NamMoi', '#Component', '#Tet2026']
const currentUser = { name: 'Bạn', avatar: 'https://i.pravatar.cc/96?img=5' }

function App() {
  const [posts, setPosts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('letters-social-posts')) || initialPosts }
    catch { return initialPosts }
  })
  const [following, setFollowing] = useState(() => {
    try { return JSON.parse(localStorage.getItem('letters-social-following')) || [] }
    catch { return [] }
  })
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('')
  const [filter, setFilter] = useState('all')
  const [showFeed, setShowFeed] = useState(true)
  const [likedOnly, setLikedOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  useEffect(() => { localStorage.setItem('letters-social-posts', JSON.stringify(posts)) }, [posts])
  useEffect(() => { localStorage.setItem('letters-social-following', JSON.stringify(following)) }, [following])
  useEffect(() => { document.title = `Letters Social - ${posts.length} bài viết` }, [posts.length])

  useEffect(() => {
    const controller = new AbortController()

    async function loadPosts() {
      try {
        const apiPosts = await getPosts(controller.signal)
        setPosts((current) => [
          ...current.filter((post) => !(typeof post.id === 'string' && post.id.startsWith('api-'))),
          ...apiPosts,
        ])
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadPosts()
    return () => controller.abort()
  }, [])

  function toggleFollow(name) {
    setFollowing((old) => old.includes(name) ? old.filter((item) => item !== name) : [...old, name])
  }
  function handleLike(id) {
    setPosts((old) => old.map((post) => post.id === id ? { ...post, likes: post.likes + (post.isLiked ? -1 : 1), isLiked: !post.isLiked } : post))
  }
  function addComment(id, content) {
    setPosts((old) => old.map((post) => post.id === id ? { ...post, comments: [...post.comments, { id: Date.now(), ...currentUser, content }] } : post))
  }
  async function addPost(content, image) {
    try {
      setSending(true)
      setSendError('')
      await sendPost({ topic: '#React', content })
      setPosts((old) => [{
        id: `local-${Date.now()}`,
        author: currentUser.name,
        avatar: currentUser.avatar,
        time: new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(new Date()),
        content,
        image,
        tags: ['#React'],
        likes: 0,
        isLiked: false,
        comments: [],
        followers: 0,
      }, ...old])
      return true
    } catch (err) {
      setSendError(err.message)
      return false
    } finally {
      setSending(false)
    }
  }
  const visiblePosts = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('vi')
    let result = posts.filter((post) => `${post.author} ${post.content}`.toLocaleLowerCase('vi').includes(needle) && (!topic || `${post.content} ${post.tags?.join(' ') || ''}`.toLowerCase().includes(topic.toLowerCase())) && (!likedOnly || post.isLiked))
    if (filter === 'following') result = result.filter((post) => following.includes(post.author))
    if (filter === 'popular') result = [...result].sort((a, b) => b.likes - a.likes)
    return result
  }, [posts, query, topic, filter, following, likedOnly])

  function clearFilters() {
    setQuery('')
    setTopic('')
    setFilter('all')
    setLikedOnly(false)
  }

  return <>
    <Header query={query} onQueryChange={setQuery} onSearch={() => {}} />
    <main className="page-shell">
      <div className="main-column">
        <NewsFeed posts={visiblePosts} totalPosts={posts.length} showFeed={showFeed} onToggleFeed={() => setShowFeed((v) => !v)} filter={filter} onFilterChange={setFilter} following={following} onFollow={toggleFollow} onLike={handleLike} onComment={addComment} onCreatePost={addPost} likedOnly={likedOnly} onLikedOnlyChange={setLikedOnly} onClearFilters={clearFilters} hasActiveFilters={Boolean(query || topic || likedOnly || filter !== 'all')} loading={loading} error={error} sending={sending} sendError={sendError} />
      </div>
      <aside className="sidebar">
        <section className="surface sidebar-card"><h2>Gợi ý theo dõi</h2>{PEOPLE.map((person) => <div className="suggestion" key={person.name}><img className="avatar" src={person.avatar} alt=""/><div className="suggestion-info"><strong>{person.name}</strong><span>{person.note}</span></div><button className={`button small ${following.includes(person.name) ? 'button-outline' : ''}`} onClick={() => toggleFollow(person.name)}>{following.includes(person.name) ? 'Đang theo dõi' : 'Theo dõi'}</button></div>)}</section>
        <section className="surface sidebar-card"><h2>Xu hướng Tết / Chủ đề</h2><div className="topics">{TOPICS.map((tag) => <button key={tag} className={`topic-pill ${topic === tag ? 'active' : ''}`} onClick={() => setTopic(topic === tag ? '' : tag)}>{tag}</button>)}</div>{topic && <button className="clear-topic" onClick={() => setTopic('')}>Xóa chủ đề ×</button>}</section>
      </aside>
    </main>
    <Footer />
  </>
}

export default App
