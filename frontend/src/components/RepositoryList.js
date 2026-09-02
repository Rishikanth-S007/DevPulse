import React, { useState, useEffect, useRef } from "react";
import repositoryService from "../services/repositoryService";
import RepositoryForm from "./RepositoryForm";

function RepositoryList({ isAdmin = false }) {
  const [repositories, setRepositories] = useState([]);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  const modalRef = useRef(null);

  useEffect(() => {
    repositoryService
      .getAll()
      .then((res) => {
        setRepositories(res.data || []);
      })
      .catch(() => {
        // Graceful failure (including 401, handled globally by the axios
        // interceptor) — just clear the list instead of crashing.
        setRepositories([]);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddClick = () => {
    setShowForm(true);
  };

  useEffect(() => {
    if (showForm && modalRef.current) {
      modalRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [showForm]);

  const handleDelete = async (id) => {
    try {
      const res = await repositoryService.remove(id);
      setMessage(res.data);
      setRepositories((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setMessage("Unable to delete repository");
    }
  };

  return (
    <div>
      {isAdmin && (
        <button onClick={handleAddClick}>Add Repository</button>
      )}

      {message && <div className="success-msg">{message}</div>}

      {showForm && (
        <div ref={modalRef}>
          <RepositoryForm
            editMode={false}
            onSaved={() => setShowForm(false)}
          />
        </div>
      )}

      <ul>
        {repositories.map((repo) => (
          <li key={repo.id}>
            <span>{repo.repoName}</span>
            <span>{repo.repoUrl}</span>
            <button onClick={() => handleDelete(repo.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RepositoryList;
