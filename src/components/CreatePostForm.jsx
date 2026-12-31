import { useRef, useState } from 'react'

export default function CreatePostForm({ onAddPost, sending, attachedLocation }) {
  const [content, setContent] = useState('')
  const [image, setImage] = useState('')
  const fileRef = useRef(null)

  async function publish(event) {
    event.preventDefault()
    if (sending || (!content.trim() && !image)) return
    const wasAdded = await onAddPost(content.trim(), image)
    if (!wasAdded) return
    setContent('')
    setImage('')
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <form className="surface composer create-form" onSubmit={publish}>
      {attachedLocation && (
        <p className="composer-location">
          Vị trí sẽ được đính kèm: {attachedLocation.address || `${attachedLocation.lat.toFixed(5)}, ${attachedLocation.lng.toFixed(5)}`}
        </p>
      )}
      <label className="create-content">
        <span>Nội dung bài viết</span>
        <textarea
          aria-label="Nội dung bài viết"
          placeholder="Bạn đang nghĩ gì? Chia sẻ không khí Tết nào..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
      </label>
      {image && <div className="image-preview">
        <img src={image} alt="Ảnh đính kèm"/>
        <button type="button" className="remove-image" onClick={() => {
          setImage('')
          if (fileRef.current) fileRef.current.value = ''
        }}>×</button>
      </div>}
      <div className="create-actions">
        <button className="button button-outline" type="button" onClick={() => fileRef.current?.click()}>
          Thêm ảnh
        </button>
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
        <button className="button" type="submit" disabled={sending || (!content.trim() && !image)}>
          {sending ? 'Đang gửi...' : 'Đăng bài'}
        </button>
      </div>
    </form>
  )
}
