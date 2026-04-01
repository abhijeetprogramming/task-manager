export default function TaskCard({ task, onDelete, onEdit }) {
  return (
    <div className="task-card">
      <p>{task.title}</p>

      <div>
        <button onClick={() => onEdit(task)}>Edit</button>
        <button onClick={() => onDelete(task._id)}>Delete</button>
      </div>
    </div>
  );
}