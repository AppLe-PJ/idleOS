use rusqlite::{Connection, OptionalExtension};
use std::path::Path;
pub fn open(path: &Path) -> rusqlite::Result<Connection> {
    let db = Connection::open(path)?;
    prepare(&db)?;
    Ok(db)
}
fn prepare(db: &Connection) -> rusqlite::Result<()> {
    db.execute_batch("CREATE TABLE IF NOT EXISTS saves(id INTEGER PRIMARY KEY CHECK(id=1),state TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS before_desktop(id INTEGER PRIMARY KEY CHECK(id=1),state TEXT NOT NULL);
 INSERT OR IGNORE INTO before_desktop SELECT 1,state FROM saves WHERE id=1 AND json_valid(state) AND json_extract(state,'$.desktopVersion') IS NULL;
 CREATE TABLE IF NOT EXISTS before_qol(id INTEGER PRIMARY KEY CHECK(id=1),state TEXT NOT NULL);
 INSERT OR IGNORE INTO before_qol SELECT 1,state FROM saves WHERE id=1 AND json_valid(state) AND json_extract(state,'$.desktopVersion')=1;
 CREATE TABLE IF NOT EXISTS legacy(id INTEGER PRIMARY KEY,state TEXT NOT NULL);
 INSERT OR IGNORE INTO legacy SELECT json_extract(state,'$.version'),state FROM saves WHERE json_valid(state) AND json_extract(state,'$.version') IN (1,2);")
}
pub fn load(db: &Connection) -> rusqlite::Result<Option<String>> {
    db.query_row("SELECT state FROM saves WHERE id=1", [], |r| r.get(0))
        .optional()
}
pub fn save(db: &Connection, state: &str) -> rusqlite::Result<()> {
    db.execute("INSERT INTO saves(id,state) VALUES(1,?1) ON CONFLICT(id) DO UPDATE SET state=excluded.state",[state])?;
    Ok(())
}
#[test]
fn upgrade() {
    let db = open(Path::new(":memory:")).unwrap();
    assert_eq!(load(&db).unwrap(), None);
    for v in 1..=3 {
        let state = format!(r#"{{"version":{v},"name":"小芽"}}"#);
        save(&db, &state).unwrap();
        prepare(&db).unwrap();
        assert_eq!(load(&db).unwrap().unwrap(), state);
    }
    assert_eq!(
        db.query_row("SELECT count(*) FROM legacy", [], |r| r.get::<_, u32>(0))
            .unwrap(),
        2
    )
}

#[test]
fn snapshot_precedes_migration() {
    let db = open(Path::new(":memory:")).unwrap();
    let old = r#"{"version":3,"main":{"name":"小芽"},"lab":{}}"#;
    save(&db, old).unwrap();
    prepare(&db).unwrap();
    save(&db, r#"{"version":3,"desktopVersion":1}"#).unwrap();
    prepare(&db).unwrap();
    assert_eq!(
        db.query_row("SELECT state FROM before_desktop", [], |r| r
            .get::<_, String>(0))
            .unwrap(),
        old
    );
}
#[test]
fn before_qol_is_once_only() {
    let db = open(Path::new(":memory:")).unwrap();
    let raw = r#"{"version":3,"desktopVersion":1,"main":{"game":{"bond":302}}}"#;
    save(&db, raw).unwrap();
    prepare(&db).unwrap();
    save(&db, r#"{"version":3,"desktopVersion":2}"#).unwrap();
    prepare(&db).unwrap();
    assert_eq!(
        db.query_row("SELECT state FROM before_qol WHERE id=1", [], |row| row
            .get::<_, String>(
            0
        ))
        .unwrap(),
        raw
    );
}
