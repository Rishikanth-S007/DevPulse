import React, { useState, useRef, useEffect } from "react";
import repositoryService from "../services/repositoryService";

function RepositoryForm({
  editMode = false,
  id,
  repoName: initialRepoName = "",
  repoUrl: initialRepoUrl = "",
  dismissTimeout = 3000,
  onSaved,
}) {
  const [repoName, setRepoName] = useState(initialRepoName);
  const [repoUrl, setRepoUrl] = useState(initialRepoUrl);
  const [visibility, setVisibility] = useState("PUBLIC");
  const [message, setMessage] = useState("");

  const inputRef = useRef(null);
  const timeoutRef = useRef(null);

  // Auto-focus the repoName field whenever editMode becomes true
  useEffect(() => {
    if (editMode && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editMode]);

  // Auto-dismiss the feedback message after `dismissTimeout` ms,
  // with the timer stored in a ref so it can be cleared on unmount.
  useEffect(() => {
    if (message) {
      timeoutRef.current = setTimeout(() => {
        setMessage("");
      }, dismissTimeout);
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [message, dismissTimeout]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { repoName, repoUrl, visibility };

    try {
      if (editMode) {
        const res = await repositoryService.update(id, data);
        setMessage(res.data);
      } else {
        const res = await repositoryService.create(data);
        setMessage(res.data);
      }
      if (onSaved) onSaved();
    } catch (err) {
      setMessage("Unable to save repository details");
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          placeholder="repoName"
          value={repoName}
          onChange={(e) => setRepoName(e.target.value)}
        />
        <input
          placeholder="repoUrl"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
        />
        <select
          aria-label="Visibility"
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
        >
          <option value="PUBLIC">PUBLIC</option>
          <option value="PRIVATE">PRIVATE</option>
        </select>
        <button type="submit">
          {editMode ? "Edit Repository" : "Add Repository"}
        </button>
      </form>
      {message && <div className="feedback">{message}</div>}
    </div>
  );
}

export default RepositoryForm;
