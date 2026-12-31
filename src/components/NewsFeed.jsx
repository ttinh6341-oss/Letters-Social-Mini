import { useRef, useState } from 'react'
import PostCard from './PostCard.jsx'

const me = { name: 'Bạn', avatar: 'https://i.pravatar.cc/96?img=5' }

function NewsFeed({
  posts,
  totalPosts,
  showFeed,
  onToggleFeed,
  filter,
  onFilterChange,
  following,
  onFollow,
  onLike,
  onComment,
  onCreatePost,
  likedOnly,
  onLikedOnlyChange,
  onClearFilters,
  hasActiveFilters,
  loading,
  error,
  sending,
  sendError,
  attachedLocation,
}) {
  const [showForm, setShowForm] = useState(false)
  const [content, setContent] = useState('')
  const [image, setImage] = useState('')
  const fileRef = useRef(null)

  async function publish() {
    if (sending) return
    if (!content.trim() && !image) return
    const wasAdded = await onCreatePost(content.trim(), image)
    if (!wasAdded) return
    setContent('')
    setImage('')
    if (fileRef.current) fileRef.current.value = ''
  }

  return <>
    <div className="composer-toggle-row">
      <button className="button button-outline" type="button" onClick={() => setShowForm((value) => !value)}>
        {showForm ? 'Đóng biểu mẫu' : 'Tạo bài viết'}
      </button>
    </div>
    {showForm && <section className="surface composer">
      <h2>Đăng bài viết mới</h2>
      {attachedLocation && (
        <p className="composer-location">
          📍 Vị trí sẽ được đính kèm: {attachedLocation.lat.toFixed(5)}, {attachedLocation.lng.toFixed(5)}
        </p>
      )}
      <div className="composer-row">
        <img className="avatar avatar-lg" src={me.avatar} alt="Ảnh đại diện của bạn"/>
        <textarea
          aria-label="Nội dung bài viết"
          placeholder="Bạn đang nghĩ gì thế? Chia sẻ không khí Tết nào... ✨🧧"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => { if (event.ctrlKey && event.key === 'Enter') publish() }}
        />
      </div>
      {image && <div className="image-preview">
        <img src={image} alt="Ảnh đính kèm"/>
        <button type="button" className="remove-image" onClick={() => {
          setImage('')
          if (fileRef.current) fileRef.current.value = ''
        }}>×</button>
      </div>}
      <div className="composer-actions">
        <div className="quick-actions">
          <button className="button button-outline" type="button" onClick={() => fileRef.current?.click()}>▧ <span>Thêm ảnh</span></button>
          <input
            ref={fileRef}
            className="file-input"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) {
                const reader = new FileReader()
                reader.onload = () => setImage(reader.result)
                reader.readAsDataURL(file)
              }
            }}
          />
          <button className="button button-outline" type="button" onClick={() => setContent((value) => `${value}${value ? ' ' : ''}🌸 🧧 ✨`)}>☺ <span>Cảm xúc</span></button>
        </div>
        <button className="button" type="button" onClick={publish} disabled={sending}>
          {sending ? 'Đang gửi...' : 'Đăng bài'}
        </button>
      </div>
    </section>}
    {sending && <p role="status">Đang gửi bài viết...</p>}
    {sendError && <p role="alert">{sendError}</p>}
    {loading && <p role="status">Đang tải bài viết từ API...</p>}
    {error && <p role="alert">{error}. Đang dùng dữ liệu đã có.</p>}
    <div className="feed-heading">
      <h2>Bảng tin <span>({totalPosts} bài viết)</span></h2>
      <button className="button button-outline hide-feed" type="button" onClick={onToggleFeed}>
        {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
      </button>
      <label className="filter-wrap">
        <span>⌄</span>
        <select aria-label="Lọc bảng tin" value={filter} onChange={(event) => onFilterChange(event.target.value)}>
          <option value="all">Các bộ lọc · Tất cả</option>
          <option value="following">Đang theo dõi</option>
          <option value="popular">Nhiều lượt thích nhất</option>
        </select>
      </label>
    </div>
    <div className="feed-options">
      <label>
        <input type="checkbox" checked={likedOnly} onChange={(event) => onLikedOnlyChange(event.target.checked)}/>
        Chỉ xem bài đã thích
      </label>
      <span>Đang hiển thị {posts.length}/{totalPosts} bài viết</span>
      {hasActiveFilters && <button className="clear-topic" type="button" onClick={onClearFilters}>Xóa bộ lọc ×</button>}
    </div>
    {showFeed && <section className="feed" aria-label="Bài viết mới nhất">
      {posts.length
        ? posts.map((post) => <PostCard key={post.id} post={post} following={following} onFollow={onFollow} onLike={onLike} onComment={onComment}/>)
        : <div className="surface empty-state">Chưa có bài viết phù hợp. Thử đổi từ khóa hoặc bộ lọc nhé.</div>}
    </section>}
  </>
}

export default NewsFeed
