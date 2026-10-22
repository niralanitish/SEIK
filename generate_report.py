"""
Single Source of Truth Redirect for PDF Generation.
All actual PDF rendering logic resides in backend/app/pdf/generate_report.py.
"""

from backend.app.pdf.generate_report import (
    generate_report,
    DEMO_DATA,
    main,
)

if __name__ == "__main__":
    main()
