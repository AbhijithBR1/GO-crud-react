import { useEffect, useState, useCallback } from "react";
import { getBooks, createBook, updateBook, deleteBook } from "../api";
import BookCard from "../components/BookCard";

export default function BooksPage({ isAuthenticated }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add-book form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [adding, setAdding] = useState(false);

  // Toast notifications
  const [toast, setToast] = useState(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBooks = useCallback(async () => {
    try {
      const data = await getBooks();
      setBooks(data || []);
      setError("");
    } catch (err) {
      setError("Failed to load books. Make sure the server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAuthor.trim()) return;

    setAdding(true);
    try {
      const book = await createBook(newTitle.trim(), newAuthor.trim());
      setBooks((prev) => [...prev, book]);
      setNewTitle("");
      setNewAuthor("");
      setShowAddForm(false);
      showToast(`"${book.title}" added successfully`);
    } catch (err) {
      showToast(err.message || "Failed to add book", "error");
    } finally {
      setAdding(false);
    }
  };

  const handleUpdateBook = async (id, title, author) => {
    try {
      const updated = await updateBook(id, title, author);
      setBooks((prev) =>
        prev.map((b) => (b.id === id ? updated : b))
      );
      showToast(`"${updated.title}" updated successfully`);
    } catch (err) {
      showToast(err.message || "Failed to update book", "error");
      throw err;
    }
  };

  const handleDeleteConfirm = (id, title) => {
    setDeleteTarget({ id, title });
  };

  const handleDeleteBook = async () => {
    if (!deleteTarget) return;
    const { id, title } = deleteTarget;
    try {
      await deleteBook(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      showToast(`"${title}" deleted`);
    } catch (err) {
      showToast(err.message || "Failed to delete book", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="books-page">
      {/* Header */}
      <div className="books-header">
        <h1>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          Library
          {!loading && <span className="books-count">{books.length} books</span>}
        </h1>

        {isAuthenticated && (
          <button
            className="btn btn-primary"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                Cancel
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add Book
              </>
            )}
          </button>
        )}
      </div>

      {/* Add Book Form */}
      {showAddForm && (
        <form className="add-book-form" onSubmit={handleAddBook}>
          <input
            className="form-input"
            placeholder="Book title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            autoFocus
          />
          <input
            className="form-input"
            placeholder="Author name"
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={adding || !newTitle.trim() || !newAuthor.trim()}
          >
            {adding ? "Adding…" : "Add Book"}
          </button>
        </form>
      )}

      {/* Error */}
      {error && (
        <div className="auth-error" style={{ marginBottom: "1.5rem" }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="loading-spinner">
          <div className="spinner" />
        </div>
      )}

      {/* Books Grid */}
      {!loading && (
        <div className="books-grid">
          {books.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              <h3>No books yet</h3>
              <p>
                {isAuthenticated
                  ? 'Click "Add Book" to get started!'
                  : "Sign in to add books to the library."}
              </p>
            </div>
          ) : (
            books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isAuthenticated={isAuthenticated}
                onUpdate={handleUpdateBook}
                onDelete={handleDeleteConfirm}
              />
            ))
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="confirm-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Book</h3>
            <p>
              Are you sure you want to delete <strong>"{deleteTarget.title}"</strong>? This action cannot be undone.
            </p>
            <div className="confirm-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDeleteBook}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === "success" ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
