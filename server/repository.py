from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from server.models import (
    AchievementEntryRow,
    ApproachStageRow,
    ContactMessageRow,
    JourneyEntryRow,
    PortfolioMetaRow,
    ProjectRow,
    SiteContentRow,
    SkillCategoryRow,
)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _site_content_to_dict(row: SiteContentRow) -> dict[str, Any]:
    return {
        "name": row.name,
        "initials": row.initials,
        "roleSubtitle": row.role_subtitle,
        "showAvailability": row.show_availability,
        "availabilityText": row.availability_text,
        "navCtaLabel": row.nav_cta_label,
        "heroHeadlineStart": row.hero_headline_start,
        "heroHeadlineHighlight": row.hero_headline_highlight,
        "heroHeadlineEnd": row.hero_headline_end,
        "heroSubtext": row.hero_subtext,
        "heroPrimaryCta": row.hero_primary_cta,
        "heroSecondaryCta": row.hero_secondary_cta,
        "heroResumeLabel": row.hero_resume_label,
        "resumeUrl": row.resume_url,
        "resumeFileName": row.resume_file_name,
        "heroIdentityTags": list(row.hero_identity_tags or []),
        "portraitUrl": row.portrait_url,
        "portraitCaptionTitle": row.portrait_caption_title,
        "portraitCaptionSubtitle": row.portrait_caption_subtitle,
        "aboutLabel": row.about_label,
        "aboutHeading": row.about_heading,
        "aboutParagraphs": list(row.about_paragraphs or []),
        "aboutLocation": row.about_location,
        "aboutEducation": row.about_education,
        "aboutFocus": row.about_focus,
        "aboutPillars": list(row.about_pillars or []),
        "skillsLabel": row.skills_label,
        "skillsHeading": row.skills_heading,
        "skillsSubtext": row.skills_subtext,
        "projectsLabel": row.projects_label,
        "projectsHeading": row.projects_heading,
        "projectsSubtext": row.projects_subtext,
        "approachLabel": row.approach_label,
        "approachHeading": row.approach_heading,
        "approachSubtext": row.approach_subtext,
        "journeyLabel": row.journey_label,
        "journeyHeading": row.journey_heading,
        "journeySubtext": row.journey_subtext,
        "achievementsLabel": row.achievements_label,
        "achievementsHeading": row.achievements_heading,
        "achievementsSubtext": row.achievements_subtext,
        "contactLabel": row.contact_label,
        "contactHeading": row.contact_heading,
        "contactSubtext": row.contact_subtext,
        "email": row.email,
        "location": row.location,
        "githubUrl": row.github_url,
        "linkedinUrl": row.linkedin_url,
        "footerTagline": row.footer_tagline,
        "adminPin": row.admin_pin,
    }


def _dict_to_site_content_row(sc: dict[str, Any]) -> SiteContentRow:
    return SiteContentRow(
        id=1,
        name=sc.get("name", ""),
        initials=sc.get("initials", ""),
        role_subtitle=sc.get("roleSubtitle", ""),
        show_availability=bool(sc.get("showAvailability", True)),
        availability_text=sc.get("availabilityText", ""),
        nav_cta_label=sc.get("navCtaLabel", ""),
        hero_headline_start=sc.get("heroHeadlineStart", ""),
        hero_headline_highlight=sc.get("heroHeadlineHighlight", ""),
        hero_headline_end=sc.get("heroHeadlineEnd", ""),
        hero_subtext=sc.get("heroSubtext", ""),
        hero_primary_cta=sc.get("heroPrimaryCta", ""),
        hero_secondary_cta=sc.get("heroSecondaryCta", ""),
        hero_resume_label=sc.get("heroResumeLabel", ""),
        resume_url=sc.get("resumeUrl", ""),
        resume_file_name=sc.get("resumeFileName", ""),
        hero_identity_tags=list(sc.get("heroIdentityTags") or []),
        portrait_url=sc.get("portraitUrl", ""),
        portrait_caption_title=sc.get("portraitCaptionTitle", ""),
        portrait_caption_subtitle=sc.get("portraitCaptionSubtitle", ""),
        about_label=sc.get("aboutLabel", ""),
        about_heading=sc.get("aboutHeading", ""),
        about_paragraphs=list(sc.get("aboutParagraphs") or []),
        about_location=sc.get("aboutLocation", ""),
        about_education=sc.get("aboutEducation", ""),
        about_focus=sc.get("aboutFocus", ""),
        about_pillars=list(sc.get("aboutPillars") or []),
        skills_label=sc.get("skillsLabel", ""),
        skills_heading=sc.get("skillsHeading", ""),
        skills_subtext=sc.get("skillsSubtext", ""),
        projects_label=sc.get("projectsLabel", ""),
        projects_heading=sc.get("projectsHeading", ""),
        projects_subtext=sc.get("projectsSubtext", ""),
        approach_label=sc.get("approachLabel", ""),
        approach_heading=sc.get("approachHeading", ""),
        approach_subtext=sc.get("approachSubtext", ""),
        journey_label=sc.get("journeyLabel", ""),
        journey_heading=sc.get("journeyHeading", ""),
        journey_subtext=sc.get("journeySubtext", ""),
        achievements_label=sc.get("achievementsLabel", ""),
        achievements_heading=sc.get("achievementsHeading", ""),
        achievements_subtext=sc.get("achievementsSubtext", ""),
        contact_label=sc.get("contactLabel", ""),
        contact_heading=sc.get("contactHeading", ""),
        contact_subtext=sc.get("contactSubtext", ""),
        email=sc.get("email", ""),
        location=sc.get("location", ""),
        github_url=sc.get("githubUrl", ""),
        linkedin_url=sc.get("linkedinUrl", ""),
        footer_tagline=sc.get("footerTagline", ""),
        admin_pin=sc.get("adminPin", "admin123"),
    )


def load_portfolio(db: Session) -> dict[str, Any] | None:
    site_row = db.get(SiteContentRow, 1)
    if site_row is None:
        return None

    meta_row = db.get(PortfolioMetaRow, 1)
    projects = db.scalars(select(ProjectRow).order_by(ProjectRow.order)).all()
    skills = db.scalars(select(SkillCategoryRow).order_by(SkillCategoryRow.position)).all()
    stages = db.scalars(select(ApproachStageRow).order_by(ApproachStageRow.position)).all()
    journey = db.scalars(select(JourneyEntryRow).order_by(JourneyEntryRow.position)).all()
    achievements = db.scalars(
        select(AchievementEntryRow).order_by(AchievementEntryRow.position)
    ).all()
    messages = db.scalars(select(ContactMessageRow).order_by(ContactMessageRow.position)).all()

    return {
        "siteContent": _site_content_to_dict(site_row),
        "projects": [
            {
                "id": p.id,
                "title": p.title,
                "slug": p.slug,
                "category": p.category,
                "shortDescription": p.short_description,
                "problemSummary": p.problem_summary,
                "techStack": list(p.tech_stack or []),
                "imageUrl": p.image_url,
                "githubUrl": p.github_url,
                "liveDemoUrl": p.live_demo_url,
                "featured": p.featured,
                "order": p.order,
                "caseStudy": dict(p.case_study or {}),
            }
            for p in projects
        ],
        "skillCategories": [
            {
                "id": s.id,
                "name": s.name,
                "description": s.description,
                "icon": s.icon,
                "skills": list(s.skills or []),
            }
            for s in skills
        ],
        "approachStages": [
            {
                "id": a.id,
                "step": a.step,
                "title": a.title,
                "description": a.description,
            }
            for a in stages
        ],
        "journeyEntries": [
            {
                "id": j.id,
                "date": j.date,
                "dateTime": j.date_time,
                "endDate": j.end_date,
                "isOngoing": j.is_ongoing,
                "title": j.title,
                "organization": j.organization,
                "category": j.category,
                "description": j.description,
                "tags": list(j.tags or []),
            }
            for j in journey
        ],
        "achievements": [
            {
                "id": a.id,
                "category": a.category,
                "title": a.title,
                "issuer": a.issuer,
                "date": a.date,
                "description": a.description,
                "link": a.link,
                "linkLabel": a.link_label,
                "badge": a.badge,
                "tags": list(a.tags or []),
            }
            for a in achievements
        ],
        "messages": [
            {
                "id": m.id,
                "name": m.name,
                "email": m.email,
                "subject": m.subject,
                "message": m.message,
                "timestamp": m.timestamp,
                "isRead": m.is_read,
            }
            for m in messages
        ],
        "lastUpdated": meta_row.last_updated if meta_row else utc_now_iso(),
    }


def save_portfolio(db: Session, payload: dict[str, Any]) -> dict[str, Any]:
    now = utc_now_iso()

    db.execute(delete(PortfolioMetaRow))
    db.execute(delete(SiteContentRow))
    db.execute(delete(ProjectRow))
    db.execute(delete(SkillCategoryRow))
    db.execute(delete(ApproachStageRow))
    db.execute(delete(JourneyEntryRow))
    db.execute(delete(AchievementEntryRow))
    db.execute(delete(ContactMessageRow))

    db.add(PortfolioMetaRow(id=1, last_updated=now))
    db.add(_dict_to_site_content_row(payload.get("siteContent", {})))

    for p in payload.get("projects", []):
        db.add(
            ProjectRow(
                id=p["id"],
                title=p.get("title", ""),
                slug=p.get("slug", ""),
                category=p.get("category", ""),
                short_description=p.get("shortDescription", ""),
                problem_summary=p.get("problemSummary", ""),
                tech_stack=list(p.get("techStack") or []),
                image_url=p.get("imageUrl", ""),
                github_url=p.get("githubUrl", ""),
                live_demo_url=p.get("liveDemoUrl", ""),
                featured=bool(p.get("featured", False)),
                order=int(p.get("order", 0)),
                case_study=dict(p.get("caseStudy") or {}),
            )
        )

    for idx, s in enumerate(payload.get("skillCategories", [])):
        db.add(
            SkillCategoryRow(
                id=s["id"],
                position=idx,
                name=s.get("name", ""),
                description=s.get("description", ""),
                icon=s.get("icon", "code"),
                skills=list(s.get("skills") or []),
            )
        )

    for idx, a in enumerate(payload.get("approachStages", [])):
        db.add(
            ApproachStageRow(
                id=a["id"],
                position=idx,
                step=a.get("step", ""),
                title=a.get("title", ""),
                description=a.get("description", ""),
            )
        )

    for idx, j in enumerate(payload.get("journeyEntries", [])):
        db.add(
            JourneyEntryRow(
                id=j["id"],
                position=idx,
                date=j.get("date", ""),
                date_time=j.get("dateTime", ""),
                end_date=j.get("endDate", ""),
                is_ongoing=bool(j.get("isOngoing", False)),
                title=j.get("title", ""),
                organization=j.get("organization", ""),
                category=j.get("category", "Education"),
                description=j.get("description", ""),
                tags=list(j.get("tags") or []),
            )
        )

    for idx, ach in enumerate(payload.get("achievements", [])):
        db.add(
            AchievementEntryRow(
                id=ach["id"],
                position=idx,
                category=ach.get("category", "Publication"),
                title=ach.get("title", ""),
                issuer=ach.get("issuer", ""),
                date=ach.get("date", ""),
                description=ach.get("description", ""),
                link=ach.get("link", ""),
                link_label=ach.get("linkLabel", ""),
                badge=ach.get("badge", ""),
                tags=list(ach.get("tags") or []),
            )
        )

    for idx, m in enumerate(payload.get("messages", [])):
        db.add(
            ContactMessageRow(
                id=m["id"],
                position=idx,
                name=m.get("name", ""),
                email=m.get("email", ""),
                subject=m.get("subject", "Portfolio Inquiry"),
                message=m.get("message", ""),
                timestamp=m.get("timestamp", now),
                is_read=bool(m.get("isRead", False)),
            )
        )

    db.commit()
    return load_portfolio(db) or {**payload, "lastUpdated": now}


def append_message(
    db: Session,
    message: dict[str, Any],
    fallback_data: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
    if db.get(SiteContentRow, 1) is None:
        if fallback_data is None:
            return None
        save_portfolio(
            db,
            {
                **fallback_data,
                "messages": [message, *(fallback_data.get("messages") or [])],
            },
        )
        return load_portfolio(db)

    min_pos = db.scalar(select(func.min(ContactMessageRow.position)))
    next_pos = (min_pos - 1) if min_pos is not None else 0
    now = utc_now_iso()

    db.add(
        ContactMessageRow(
            id=message["id"],
            position=next_pos,
            name=message["name"],
            email=message["email"],
            subject=message.get("subject") or "Portfolio Inquiry",
            message=message["message"],
            timestamp=message.get("timestamp") or now,
            is_read=bool(message.get("isRead", False)),
        )
    )

    meta = db.get(PortfolioMetaRow, 1)
    if meta is None:
        db.add(PortfolioMetaRow(id=1, last_updated=now))
    else:
        meta.last_updated = now

    db.commit()
    return load_portfolio(db)
