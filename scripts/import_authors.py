import argparse
import csv
import sys
from pathlib import Path

from fastapi import HTTPException

from app.core.database import SessionLocal
from app.schemas.user_schema import UserCreate
from app.services.user_service import UserService


def slugify(value: str) -> str:
    cleaned = "".join(ch.lower() if ch.isalnum() else "-" for ch in value)
    cleaned = "-".join(filter(None, cleaned.split("-")))
    return cleaned or "author"


def import_authors(csv_path: Path, args):
    session = SessionLocal()
    service = UserService(session)
    created_users = 0

    with csv_path.open("r", encoding=args.encoding, newline="") as csv_file:
        reader = csv.DictReader(csv_file)
        required_col = args.name_column
        if required_col not in reader.fieldnames:
            raise SystemExit(f"CSV içerisinde '{required_col}' kolonu bulunamadı.")

        for row in reader:
            author_name = (row.get(args.name_column) or "").strip()
            if not author_name:
                continue

            username = (row.get(args.username_column or "", "") or "").strip()
            email = (row.get(args.email_column or "", "") or "").strip()
            password = (row.get(args.password_column or "", "") or "").strip() or args.default_password

            slug = slugify(author_name)
            username = username or slug
            email = email or f"{slug}@authors.local"

            try:
                service.create_user(
                    UserCreate(
                        username=username,
                        email=email,
                        password=password,
                        role="author",
                    )
                )
                created_users += 1
            except HTTPException as exc:
                if exc.status_code != 400:
                    session.close()
                    raise

    session.close()
    return created_users


def main():
    parser = argparse.ArgumentParser(description="Kaggle yazar verilerini sisteme aktarır.")
    parser.add_argument("csv", type=Path, help="İçe aktarılacak CSV dosyasının yolu")
    parser.add_argument("--name-column", default="author", help="Yazar isimlerinin bulunduğu sütun adı")
    parser.add_argument("--username-column", default=None, help="Kullanıcı adı için sütun adı (varsayılan: isimden türet)")
    parser.add_argument("--email-column", default=None, help="E-posta için sütun adı (varsayılan: otomatik)")
    parser.add_argument("--password-column", default=None, help="Parola için sütun adı (varsayılan: --default-password)")
    parser.add_argument("--default-password", default="author123", help="Parola sütunu yoksa kullanılacak varsayılan parola")
    parser.add_argument("--encoding", default="utf-8", help="CSV dosyasının karakter kodlaması")
    args = parser.parse_args()

    if not args.csv.exists():
        raise SystemExit(f"Dosya bulunamadı: {args.csv}")

    created_users = import_authors(args.csv, args)
    print(f"{created_users} yeni yazar hesabı oluşturuldu.")


if __name__ == "__main__":
    # Uygulamayı kök dizinden çalıştırdığından emin ol
    sys.exit(main())
