from __future__ import annotations

from typing import Any

from sqlalchemy import Boolean, Integer, JSON, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from server.database import Base

# Use native JSONB on PostgreSQL while remaining compatible with other dialects for testing.
JSON_TYPE = JSON().with_variant(JSONB(), "postgresql")


class PortfolioMetaRow(Base):
    __tablename__ = "portfolio_meta"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    last_updated: Mapped[str] = mapped_column(String(64), nullable=False)


class SiteContentRow(Base):
    __tablename__ = "site_content"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    initials: Mapped[str] = mapped_column(String(32), nullable=False)
    role_subtitle: Mapped[str] = mapped_column(String(255), nullable=False)
    show_availability: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    availability_text: Mapped[str] = mapped_column(String(255), nullable=False)
    nav_cta_label: Mapped[str] = mapped_column(String(120), nullable=False)

    hero_headline_start: Mapped[str] = mapped_column(String(255), nullable=False)
    hero_headline_highlight: Mapped[str] = mapped_column(String(255), nullable=False)
    hero_headline_end: Mapped[str] = mapped_column(String(255), nullable=False)
    hero_subtext: Mapped[str] = mapped_column(Text, nullable=False)
    hero_primary_cta: Mapped[str] = mapped_column(String(120), nullable=False)
    hero_secondary_cta: Mapped[str] = mapped_column(String(120), nullable=False)
    hero_resume_label: Mapped[str] = mapped_column(String(120), nullable=False)
    resume_url: Mapped[str] = mapped_column(Text, nullable=False, default="")
    resume_file_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    hero_identity_tags: Mapped[list[str]] = mapped_column(JSON_TYPE, nullable=False, default=list)
    portrait_url: Mapped[str] = mapped_column(Text, nullable=False, default="")
    portrait_caption_title: Mapped[str] = mapped_column(String(255), nullable=False)
    portrait_caption_subtitle: Mapped[str] = mapped_column(String(255), nullable=False)

    about_label: Mapped[str] = mapped_column(String(255), nullable=False)
    about_heading: Mapped[str] = mapped_column(Text, nullable=False)
    about_paragraphs: Mapped[list[str]] = mapped_column(JSON_TYPE, nullable=False, default=list)
    about_location: Mapped[str] = mapped_column(String(255), nullable=False)
    about_education: Mapped[str] = mapped_column(String(500), nullable=False)
    about_focus: Mapped[str] = mapped_column(String(500), nullable=False)
    about_pillars: Mapped[list[dict[str, Any]]] = mapped_column(
        JSON_TYPE, nullable=False, default=list
    )

    skills_label: Mapped[str] = mapped_column(String(255), nullable=False)
    skills_heading: Mapped[str] = mapped_column(Text, nullable=False)
    skills_subtext: Mapped[str] = mapped_column(Text, nullable=False)

    projects_label: Mapped[str] = mapped_column(String(255), nullable=False)
    projects_heading: Mapped[str] = mapped_column(Text, nullable=False)
    projects_subtext: Mapped[str] = mapped_column(Text, nullable=False)

    approach_label: Mapped[str] = mapped_column(String(255), nullable=False)
    approach_heading: Mapped[str] = mapped_column(Text, nullable=False)
    approach_subtext: Mapped[str] = mapped_column(Text, nullable=False)

    journey_label: Mapped[str] = mapped_column(String(255), nullable=False)
    journey_heading: Mapped[str] = mapped_column(Text, nullable=False)
    journey_subtext: Mapped[str] = mapped_column(Text, nullable=False)

    achievements_label: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    achievements_heading: Mapped[str] = mapped_column(Text, nullable=False, default="")
    achievements_subtext: Mapped[str] = mapped_column(Text, nullable=False, default="")

    contact_label: Mapped[str] = mapped_column(String(255), nullable=False)
    contact_heading: Mapped[str] = mapped_column(Text, nullable=False)
    contact_subtext: Mapped[str] = mapped_column(Text, nullable=False)

    email: Mapped[str] = mapped_column(String(255), nullable=False)
    location: Mapped[str] = mapped_column(String(255), nullable=False)
    github_url: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    linkedin_url: Mapped[str] = mapped_column(String(500), nullable=False, default="")

    footer_tagline: Mapped[str] = mapped_column(Text, nullable=False)
    admin_pin: Mapped[str] = mapped_column(String(128), nullable=False, default="admin123")


class ProjectRow(Base):
    __tablename__ = "projects"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(255), nullable=False)
    short_description: Mapped[str] = mapped_column(Text, nullable=False)
    problem_summary: Mapped[str] = mapped_column(Text, nullable=False)
    tech_stack: Mapped[list[str]] = mapped_column(JSON_TYPE, nullable=False, default=list)
    image_url: Mapped[str] = mapped_column(Text, nullable=False, default="")
    github_url: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    live_demo_url: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    featured: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    case_study: Mapped[dict[str, Any]] = mapped_column(JSON_TYPE, nullable=False, default=dict)


class SkillCategoryRow(Base):
    __tablename__ = "skill_categories"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    icon: Mapped[str] = mapped_column(String(64), nullable=False)
    skills: Mapped[list[str]] = mapped_column(JSON_TYPE, nullable=False, default=list)


class ApproachStageRow(Base):
    __tablename__ = "approach_stages"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    step: Mapped[str] = mapped_column(String(32), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)


class JourneyEntryRow(Base):
    __tablename__ = "journey_entries"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    date: Mapped[str] = mapped_column(String(120), nullable=False)
    date_time: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    end_date: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    is_ongoing: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    organization: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    tags: Mapped[list[str]] = mapped_column(JSON_TYPE, nullable=False, default=list)


class AchievementEntryRow(Base):
    __tablename__ = "achievements"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    issuer: Mapped[str] = mapped_column(String(255), nullable=False)
    date: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    description: Mapped[str] = mapped_column(Text, nullable=False)
    link: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    link_label: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    badge: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    tags: Mapped[list[str]] = mapped_column(JSON_TYPE, nullable=False, default=list)


class ContactMessageRow(Base):
    __tablename__ = "contact_messages"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    subject: Mapped[str] = mapped_column(String(500), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    timestamp: Mapped[str] = mapped_column(String(64), nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
