import { useEffect, useState } from "react";
import API from "../services/api";
import TaskCard from "./TaskCard";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "react-beautiful-dnd";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const res = await API.get("/tasks");
    setTasks(res.data);
  };

  const handleAddTask = async () => {
    if (!title.trim()) return alert("Enter task");

    const res = await API.post("/tasks", {
      title,
      status: "pending",
    });

    setTasks([...tasks, res.data]);
    setTitle("");
  };

  const handleDelete = async (id) => {
    await API.delete(`/tasks/${id}`);
    setTasks(tasks.filter((t) => t._id !== id));
  };

  const handleEdit = async (task) => {
    const newTitle = prompt("Edit task", task.title);
    if (!newTitle) return;

    await API.put(`/tasks/${task._id}`, {
      title: newTitle,
    });

    setTasks(
      tasks.map((t) =>
        t._id === task._id ? { ...t, title: newTitle } : t
      )
    );
  };

  const handleDrag = async (result) => {
    if (!result.destination) return;

    const sourceCol = result.source.droppableId;
    const destCol = result.destination.droppableId;

    if (sourceCol === destCol) return;

    const taskId = result.draggableId;

    const oldTasks = [...tasks];

    const updatedTasks = tasks.map((task) =>
      task._id === taskId
        ? { ...task, status: destCol }
        : task
    );

    setTasks(updatedTasks);

    try {
      await API.put(`/tasks/${taskId}`, {
        status: destCol,
      });
    } catch {
      setTasks(oldTasks);
    }
  };

  const columns = {
    pending: tasks.filter((t) => t.status === "pending"),
    "in-progress": tasks.filter(
      (t) =>
        t.status === "in-progress" ||
        t.status === "inprogress"
    ),
    completed: tasks.filter((t) => t.status === "completed"),
  };

  return (
    <div className="container">

      <div className="add-task">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task..."
        />
        <button onClick={handleAddTask}>Add</button>
      </div>

      <DragDropContext onDragEnd={handleDrag}>
        {Object.keys(columns).map((col) => (
          <Droppable droppableId={col} key={col}>
            {(provided) => (
              <div
                className="column"
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <h3>{col.toUpperCase()}</h3>

                {columns[col].length === 0 && <p>No Tasks</p>}

                {columns[col].map((task, index) => (
                  <Draggable
                    key={task._id}
                    draggableId={String(task._id)}
                    index={index}
                  >
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                      >
                        <TaskCard
                          task={task}
                          onDelete={handleDelete}
                          onEdit={handleEdit}
                        />
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </div>
            )}
          </Droppable>
        ))}
      </DragDropContext>
    </div>
  );
}