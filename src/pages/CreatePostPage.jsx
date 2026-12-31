import CreatePostForm from '../components/CreatePostForm.jsx'

export default function CreatePostPage({ onAddPost, sending, sendError, attachedLocation }) {
  return (
    <section>
      <div className="page-heading">
        <h1>Đăng bài mới</h1>
        <p>Chia sẻ nội dung mới lên bảng tin của lớp.</p>
      </div>
      <CreatePostForm onAddPost={onAddPost} sending={sending} attachedLocation={attachedLocation} />
      {sendError && <p role="alert" className="route-error">{sendError}</p>}
    </section>
  )
}
