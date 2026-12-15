pub type Times = (u64, u64, u64);
pub fn usage(old: Times, new: Times) -> Option<f64> {
    let idle = new.0.checked_sub(old.0)?;
    // Kernel time includes idle on Windows.
    let total = new
        .1
        .checked_sub(old.1)?
        .checked_add(new.2.checked_sub(old.2)?)?;
    if total == 0 || idle > total {
        return None;
    }
    Some(100.0 * (total - idle) as f64 / total as f64)
}
#[cfg(windows)]
pub fn read() -> (Option<Times>, Option<f64>) {
    use windows_sys::Win32::{
        Foundation::FILETIME,
        System::{
            SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX},
            Threading::GetSystemTimes,
        },
    };
    fn ticks(v: FILETIME) -> u64 {
        (v.dwHighDateTime as u64) << 32 | v.dwLowDateTime as u64
    }
    let (mut idle, mut kernel, mut user) = (
        FILETIME::default(),
        FILETIME::default(),
        FILETIME::default(),
    );
    let mut memory = MEMORYSTATUSEX {
        dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32,
        ..Default::default()
    };
    // SAFETY: out pointers are valid for the duration of these synchronous Win32 calls.
    let times = (unsafe { GetSystemTimes(&mut idle, &mut kernel, &mut user) } != 0)
        .then(|| (ticks(idle), ticks(kernel), ticks(user)));
    let ram = (unsafe { GlobalMemoryStatusEx(&mut memory) } != 0
        && memory.ullTotalPhys > 0
        && memory.ullAvailPhys <= memory.ullTotalPhys)
        .then(|| 100.0 * (1.0 - memory.ullAvailPhys as f64 / memory.ullTotalPhys as f64));
    (times, ram)
}
#[test]
fn samples() {
    assert_eq!(usage((0, 0, 0), (4, 6, 2)), Some(50.));
    assert_eq!(usage((1, 2, 3), (1, 2, 3)), None);
    assert_eq!(usage((0, 0, 0), (8, 1, 1)), None);
    assert_eq!(usage((1, 0, 0), (0, 5, 5)), None)
}
