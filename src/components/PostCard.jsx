import { useState } from 'react'

function PostCard({ post, following, onFollow, onLike, onComment }) {
  const [comment, setComment] = useState('')
  const [commentsOpen, setCommentsOpen] = useState(true)
  const [shared, setShared] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const avatar = post.avatar || `https://i.pravatar.cc/96?img=${(post.id % 60) + 1}`
  const isLongPost = post.content.length > 120
  function sendComment(event) {
    event.preventDefault()
    if (!comment.trim()) return
    onComment(post.id, comment.trim())
    setComment('')
  }
  async function sharePost() {
    const text = `${post.author}: ${post.content}`
    try { if (navigator.share) await navigator.share({ title: 'Letters Social Mini', text }); else if (navigator.clipboard) await navigator.clipboard.writeText(text) } catch { /* Chia sẻ có thể bị người dùng đóng. */ }
    setShared(true)
    window.setTimeout(() => setShared(false), 1800)
  }
  return <article className="surface post-card"><div className="post-meta"><img className="avatar" src={avatar} alt=""/><div className="post-author"><div className="author-line"><strong>{post.author}</strong>{post.author !== 'Bạn' && <button className={`follow-link ${following.includes(post.author) ? 'following' : ''}`} onClick={() => onFollow(post.author)}>{following.includes(post.author) ? '✓ Đã theo dõi' : '+ Theo dõi'}</button>}</div><span className="post-time">{post.time}</span></div><time>{post.time}</time></div><p className="post-content">{expanded || !isLongPost ? post.content : `${post.content.slice(0, 120)}...`}</p>{isLongPost && <button className="text-action expand-post" type="button" onClick={() => setExpanded((value) => !value)}>{expanded ? 'Thu gọn' : 'Xem thêm'}</button>}{post.location && <p className="post-location">📍 {post.location.address || `Có vị trí đính kèm: ${post.location.lat.toFixed(5)}, ${post.location.lng.toFixed(5)}`}</p>}{post.image && <img className="post-image" src={post.image} alt="Ảnh bài viết"/>}<div className="post-actions"><button className={`text-action like-action ${post.isLiked ? 'liked' : ''}`} onClick={() => onLike(post.id)}>{post.isLiked ? '♥ Đã thích' : '♡ Thích'} ({post.likes})</button><button className="text-action" onClick={() => setCommentsOpen((v) => !v)}>◯ Bình luận ({post.comments?.length || 0})</button><button className="text-action" onClick={sharePost}>{shared ? '✓ Đã chia sẻ' : '⇄ Chia sẻ'}</button><span className="follower-count">👥 +{post.followers ?? 4}</span></div>{commentsOpen && <div className="comment-section">{post.comments?.map((item) => <div className="comment" key={item.id}><img className="avatar avatar-sm" src={item.avatar || 'https://i.pravatar.cc/96?img=5'} alt=""/><p><strong>{item.name}</strong> {item.content}</p></div>)}<form className="comment-form" onSubmit={sendComment}><img className="avatar avatar-sm" src="https://i.pravatar.cc/96?img=5" alt=""/><input aria-label="Viết bình luận" placeholder="Viết bình luận..." value={comment} onChange={(event) => setComment(event.target.value)}/><button className="button small" type="submit">Gửi</button></form></div>}</article>
}
export default PostCard
