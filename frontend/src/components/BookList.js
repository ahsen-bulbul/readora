import React, { useEffect, useState } from "react";
import { fetchBooks } from "../services/api";

export default function BookList() {
    const [books, setBooks] = useState([]);

    useEffect(() => {
        const loadBooks = async () => {
            const data = await fetchBooks();
            setBooks(data);
        };
        loadBooks();
    }, []);

    return (
        <div>
            <h2>Books</h2>
            {books.length === 0 && <p>No books available</p>}
            <ul>
                {books.map(book => (
                    <li key={book.id}>
                        <strong>{book.title}</strong> by {book.author}
                    </li>
                ))}
            </ul>
        </div>
    );
}
