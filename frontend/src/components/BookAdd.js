import React, { useState } from "react";

export default function BookAdd({ token, onBookAdded }) {
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");

    const handleAddBook = async () => {
        if (!title || !author) return;

        const res = await fetch("http://127.0.0.1:8000/books/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ title, author })
        });

        if (res.ok) {
            setTitle("");
            setAuthor("");
            onBookAdded(); // Book list refresh
        } else {
            alert("Failed to add book");
        }
    };

    return (
        <div>
            <h3>Add New Book</h3>
            <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
            <input placeholder="Author" value={author} onChange={e => setAuthor(e.target.value)} />
            <button onClick={handleAddBook}>Add Book</button>
        </div>
    );
}
