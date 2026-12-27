"""Books and their chapters."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import func, select

from ..api import Api, ApiIn, Limit, Page, paginate
from ..deps import Db, Principal, can
from ..errors import not_found
from ..models import Book, Chapter
from ..records import audit

router = APIRouter(prefix="/v1", tags=["Books"])
Reader, Editor = Annotated[Principal, can("learning.view")], Annotated[Principal, can("learning.edit")]


class BookIn(ApiIn):
    title: str = Field(min_length=1, max_length=200)
    subject: str = Field(min_length=1, max_length=80)
    grade: str = Field(min_length=1, max_length=10)
    language: str = Field("English", max_length=40)
    published: bool = Field(False, description="Children and parents only see published books")


class BookOut(Api):
    id: UUID
    title: str
    subject: str
    grade: str
    language: str
    published: bool


class ChapterIn(ApiIn):
    title: str = Field(min_length=1, max_length=200)
    body: str = Field("", max_length=200_000)


class ChapterOut(Api):
    id: UUID
    number: int
    title: str
    body: str


class BookFull(BookOut):
    chapters: list[ChapterOut]


def _book(db: Db, me: Principal, book_id: UUID) -> Book:
    b = db.get(Book, book_id)
    if not b or not (b.published or me.can("learning.edit")):
        raise not_found("book")
    return b


@router.get("/books")
def books(me: Reader, db: Db, grade: str = "", subject: str = "", cursor: str | None = None, limit: Limit = 50) -> Page[BookOut]:
    q = select(Book)
    if not me.can("learning.edit"):
        q = q.where(Book.published)
    if grade:
        q = q.where(Book.grade == grade)
    if subject:
        q = q.where(func.lower(Book.subject) == subject.lower())
    rows, nxt, total = paginate(db, q, [Book.title, Book.id], cursor, limit)
    return Page[BookOut](items=rows, next_cursor=nxt, total=total)


@router.post("/books", status_code=201)
def add_book(body: BookIn, me: Editor, db: Db) -> BookOut:
    b = Book(**body.model_dump())
    db.add(b)
    db.flush()
    audit(db, me, "book.added", "book", b.id, title=b.title)
    db.commit()
    return BookOut.model_validate(b)


@router.get("/books/{book_id}")
def book(book_id: UUID, me: Reader, db: Db) -> BookFull:
    return BookFull.model_validate(_book(db, me, book_id))


@router.put("/books/{book_id}")
def change_book(book_id: UUID, body: BookIn, me: Editor, db: Db) -> BookOut:
    b = _book(db, me, book_id)
    for k, v in body.model_dump().items():
        setattr(b, k, v)
    audit(db, me, "book.changed", "book", b.id, published=b.published)
    db.commit()
    return BookOut.model_validate(b)


@router.post("/books/{book_id}/chapters", status_code=201)
def add_chapter(book_id: UUID, body: ChapterIn, me: Editor, db: Db) -> ChapterOut:
    # The lock keeps two chapters added at the same moment from taking the same number.
    b = db.scalar(select(Book).where(Book.id == book_id).with_for_update())
    if not b:
        raise not_found("book")
    last = db.scalar(select(func.max(Chapter.number)).where(Chapter.book_id == b.id)) or 0
    c = Chapter(book_id=b.id, number=last + 1, **body.model_dump())
    db.add(c)
    db.flush()
    audit(db, me, "chapter.added", "chapter", c.id, book=b.title)
    db.commit()
    return ChapterOut.model_validate(c)


@router.put("/chapters/{chapter_id}")
def change_chapter(chapter_id: UUID, body: ChapterIn, me: Editor, db: Db) -> ChapterOut:
    c = db.get(Chapter, chapter_id)
    if not c:
        raise not_found("chapter")
    c.title, c.body = body.title, body.body
    audit(db, me, "chapter.changed", "chapter", c.id)
    db.commit()
    return ChapterOut.model_validate(c)
