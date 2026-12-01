import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateThread, deleteThread } from "../services/threads.service";

function errorText(error) {
  return error?.response?.data?.error || error?.response?.data?.message || error?.message;
}

export default function ThreadItem({ thread }) {
  const [title, setTitle] = useState(thread.title);
  const [editing, setEditing] = useState(false);

  const queryClient = useQueryClient();

  // EDIT: the list AND this thread's detail are now out of date.
  const editMutation = useMutation({
    mutationFn: ({ id, data }) => updateThread(id, data),
    onSuccess: (updated, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      queryClient.invalidateQueries({ queryKey: ["thread", id] });
      setEditing(false);
    },
  });

  // DELETE: only the list needs refreshing (the detail no longer exists).
  const deleteMutation = useMutation({
    mutationFn: deleteThread,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
  });

  function handleSave() {
    if (editMutation.isPending) return;
    editMutation.mutate({ id: thread.id, data: { title } });
  }

  function handleDelete() {
    if (deleteMutation.isPending) return;
    deleteMutation.mutate(thread.id);
  }

  if (editing) {
    return (
      <li className="card">
        <input
          className="edit-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="row">
          <button className="btn-primary" onClick={handleSave} disabled={editMutation.isPending}>
            {editMutation.isPending ? "Saving…" : "Save"}
          </button>
          <button
            className="btn-ghost"
            disabled={editMutation.isPending}
            onClick={() => {
              setTitle(thread.title);
              editMutation.reset();
              setEditing(false);
            }}
          >
            Cancel
          </button>
        </div>
        {editMutation.isError && <p className="err">{errorText(editMutation.error)}</p>}
      </li>
    );
  }

  return (
    <li className="card">
      <h3>{thread.title}</h3>
      <p>{thread.body}</p>
      <div className="row">
        <button
          className="btn-ghost"
          disabled={deleteMutation.isPending}
          onClick={() => {
            setTitle(thread.title);
            setEditing(true);
          }}
        >
          Edit
        </button>
        <button className="btn-danger" onClick={handleDelete} disabled={deleteMutation.isPending}>
          {deleteMutation.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>
      {deleteMutation.isError && <p className="err">{errorText(deleteMutation.error)}</p>}
    </li>
  );
}
