import argparse
import csv
import re
import sys
import unicodedata
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.book import Book
from app.models.user import User
from app.services.user_service import pwd_context
import app.models.reading  # noqa: F401  # ensures Reading model is registered
import app.models.reading_like  # noqa: F401  # ensures ReadingLike is registered
import app.models.notification  # noqa: F401  # ensures Notification is registered


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_text = normalized.encode("ascii", "ignore").decode("ascii")
    ascii_text = re.sub(r"[^a-zA-Z0-9]+", "-", ascii_text).strip("-").lower()
    return ascii_text or "author"


EMAIL_DOMAIN = "authors.example.com"


def ensure_author(session: Session, name: str, default_password: str) -> tuple[User, bool]:
    name = name.strip()
    if not name:
        raise ValueError("Author name boş olamaz")

    preferred_username = slugify(name)
    username_candidates = {name, preferred_username}
    existing = (
        session.query(User)
        .filter(User.username.in_(username_candidates))
        .first()
    )
    if existing:
        needs_reset = False
        try:
            if not pwd_context.verify(default_password, existing.hashed_password):
                needs_reset = True
        except ValueError:
            needs_reset = True
        if needs_reset:
            existing.hashed_password = pwd_context.hash(default_password)

        if existing.email.endswith("@authors.local"):
            existing.email = f"{existing.username}@{EMAIL_DOMAIN}"

        return existing, False

    base_username = preferred_username or "author"
    username = base_username
    suffix = 1
    while session.query(User).filter(User.username == username).first():
        suffix += 1
        username = f"{base_username}-{suffix}"

    email = f"{username}@{EMAIL_DOMAIN}"
    password_hash = pwd_context.hash(default_password)
    user = User(
        username=username,
        email=email,
        hashed_password=password_hash,
        role="author",
    )
    session.add(user)
    session.flush()  # id'yi hemen alabilmek için
    return user, True


def rating_from_counts(like_value: str | None) -> int:
    try:
        likes = int((like_value or "0").replace(",", ""))
    except ValueError:
        likes = 0
    if likes >= 120000:
        return 5
    if likes >= 80000:
        return 4
    if likes >= 50000:
        return 3
    if likes >= 20000:
        return 2
    return 1


def format_description(author: str, reads: str | None, likes: str | None) -> str:
    reads = reads or "bilinmiyor"
    likes = likes or "bilinmiyor"
    return (
        f"{author} tarafından yazılan bu kitap Kaggle listesinden aktarıldı. "
        f"Okuma sayısı: {reads}, beğeni sayısı: {likes}."
    )


def import_books(args) -> tuple[int, int, int]:
    csv_path: Path = args.csv
    if not csv_path.exists():
        raise SystemExit(f"Dosya bulunamadı: {csv_path}")

    session = SessionLocal()
    created_authors = 0
    created_books = 0
    skipped_rows = 0

    with csv_path.open("r", encoding=args.encoding, newline="") as csv_file:
        reader = csv.DictReader(csv_file)
        missing_columns = [
            column
            for column in (args.title_column, args.author_column)
            if column not in reader.fieldnames
        ]
        if missing_columns:
            session.close()
            raise SystemExit(f"CSV içerisinde eksik kolon(lar) var: {', '.join(missing_columns)}")

        for index, row in enumerate(reader, start=2):  # 2 -> başlık satırını hesaba kat
            title = (row.get(args.title_column) or "").strip()
            author_name = (row.get(args.author_column) or "").strip()
            if not title or not author_name:
                skipped_rows += 1
                continue

            try:
                author_user, created = ensure_author(session, author_name, args.default_password)
            except ValueError:
                skipped_rows += 1
                continue

            if created:
                created_authors += 1

            existing_book = (
                session.query(Book)
                .filter(Book.title == title, Book.author_id == author_user.id)
                .first()
            )
            if existing_book:
                skipped_rows += 1
                continue

            reads = row.get(args.reads_column) if args.reads_column else None
            likes = row.get(args.likes_column) if args.likes_column else None

            book = Book(
                title=title,
                description=format_description(author_name, reads, likes),
                rating=rating_from_counts(likes),
                owner_id=author_user.id,
                author_id=author_user.id,
            )
            session.add(book)
            created_books += 1

    session.commit()
    session.close()
    return created_authors, created_books, skipped_rows


def main():
    parser = argparse.ArgumentParser(
        description="Kaggle CSV dosyasından yazar ve kitap verilerini içe aktarır."
    )
    parser.add_argument(
        "csv",
        nargs="?",
        default=Path("uploads/En ok okunan kitaplar.csv"),
        type=Path,
        help="İçe aktarılacak CSV dosyası (varsayılan: uploads/En ok okunan kitaplar.csv)",
    )
    parser.add_argument("--title-column", default="Kitabin_Adi", help="Kitap isimlerinin bulunduğu kolon")
    parser.add_argument("--author-column", default="Yazarin_Adi", help="Yazar isimlerinin bulunduğu kolon")
    parser.add_argument("--reads-column", default="Okuma_sayisi", help="Okuma sayısı kolonu (isteğe bağlı)")
    parser.add_argument("--likes-column", default="begenen_sayisi", help="Beğeni sayısı kolonu (isteğe bağlı)")
    parser.add_argument(
        "--default-password",
        default="author123",
        help="Yeni oluşturulan yazar hesaplarına atanacak varsayılan parola",
    )
    parser.add_argument("--encoding", default="utf-8", help="CSV dosyasının karakter seti")
    args = parser.parse_args()

    created_authors, created_books, skipped_rows = import_books(args)
    print(
        f"Yeni yazar: {created_authors}, yeni kitap: {created_books}, atlanan satır: {skipped_rows}"
    )


if __name__ == "__main__":
    sys.exit(main())
