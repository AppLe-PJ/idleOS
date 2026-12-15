use std::path::Path;
#[derive(serde::Serialize)]
pub struct Entry {
    name: String,
    size: u64,
}
#[derive(Default, serde::Serialize)]
pub struct Preview {
    items: Vec<Entry>,
    skipped: usize,
    truncated: bool,
}
pub fn scan(root: &Path, limit: usize) -> Result<Preview, String> {
    let mut result = Preview::default();
    for (i, item) in std::fs::read_dir(root)
        .map_err(|_| "資料夾不可用")?
        .enumerate()
    {
        if i == limit {
            result.truncated = true;
            break;
        }
        let Ok(entry) = item else {
            result.skipped += 1;
            continue;
        };
        // DirEntry metadata does not follow links. Never open files or recurse into directories.
        let Ok(meta) = entry.metadata() else {
            result.skipped += 1;
            continue;
        };
        if !meta.is_file() {
            result.skipped += 1;
            continue;
        }
        result.items.push(Entry {
            name: entry.file_name().to_string_lossy().into_owned(),
            size: meta.len(),
        })
    }
    Ok(result)
}
#[test]
fn metadata_only() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
    let sample = scan(&root, 5000).unwrap();
    let entry = sample
        .items
        .iter()
        .find(|e| e.name == "analysis.rs")
        .unwrap();
    assert_eq!(entry.size, include_bytes!("analysis.rs").len() as u64);
    assert!(scan(&root, 1).unwrap().truncated);
    assert!(scan(&root.join("analysis.rs"), 10).is_err())
}
