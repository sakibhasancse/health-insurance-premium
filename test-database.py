#!/usr/bin/env python3
"""
Database Connection Test for Docker Environment
Tests SQLite database connectivity and permissions
"""

import os
import sqlite3
import sys
from pathlib import Path

def test_database_connection():
    """Test database connection and permissions"""
    
    print("🔍 Testing Database Connection...")
    print("=" * 50)
    
    # Get database path from environment or use default
    db_url = os.getenv('DATABASE_URL', 'sqlite:///app/data/health_insurance.db')
    
    # Extract SQLite path
    if db_url.startswith('sqlite:///'):
        db_path = db_url.replace('sqlite:///', '')
    else:
        print(f"❌ Unsupported database URL: {db_url}")
        return False
    
    print(f"📍 Database URL: {db_url}")
    print(f"📁 Database Path: {db_path}")
    
    # Check if directory exists
    db_dir = Path(db_path).parent
    print(f"📂 Database Directory: {db_dir}")
    
    if not db_dir.exists():
        print(f"❌ Database directory does not exist: {db_dir}")
        try:
            db_dir.mkdir(parents=True, exist_ok=True)
            print(f"✅ Created database directory: {db_dir}")
        except Exception as e:
            print(f"❌ Failed to create directory: {e}")
            return False
    else:
        print(f"✅ Database directory exists: {db_dir}")
    
    # Check directory permissions
    if os.access(db_dir, os.W_OK):
        print("✅ Database directory is writable")
    else:
        print("❌ Database directory is not writable")
        return False
    
    # Test SQLite connection
    try:
        print("🔄 Testing SQLite connection...")
        
        # Connect to database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Test query
        cursor.execute("SELECT 1")
        result = cursor.fetchone()
        
        if result and result[0] == 1:
            print("✅ SQLite connection successful")
        else:
            print("❌ SQLite query failed")
            return False
        
        # Test table creation
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS test_table (
                id INTEGER PRIMARY KEY,
                name TEXT
            )
        """)
        
        # Test insert
        cursor.execute("INSERT INTO test_table (name) VALUES (?)", ("test",))
        conn.commit()
        
        # Test select
        cursor.execute("SELECT COUNT(*) FROM test_table")
        count = cursor.fetchone()[0]
        
        print(f"✅ Database operations successful (test records: {count})")
        
        # Cleanup test table
        cursor.execute("DROP TABLE IF EXISTS test_table")
        conn.commit()
        
        conn.close()
        print("✅ Database connection closed successfully")
        
        return True
        
    except sqlite3.OperationalError as e:
        print(f"❌ SQLite Operational Error: {e}")
        if "unable to open database file" in str(e):
            print("💡 Suggestion: Run fix-permissions.sh or check Docker volume mounting")
        return False
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return False

def main():
    """Main test function"""
    
    print("🏥 Health Insurance Platform - Database Test")
    print("=" * 50)
    
    success = test_database_connection()
    
    print("\n" + "=" * 50)
    if success:
        print("🎉 All database tests passed!")
        print("✅ Your database is ready for the application")
        sys.exit(0)
    else:
        print("❌ Database tests failed!")
        print("🔧 Please fix the issues above before starting the application")
        sys.exit(1)

if __name__ == "__main__":
    main()