//! In-process HTML minification with the Blood bminhtml core.

use std::fmt;

const MAX_INPUT: usize = 64 * 1024 * 1024;

extern "C" {
    fn bminhtml_runtime_thread_enter() -> i32;
    fn bminhtml_runtime_last_trap_code() -> i32;
    fn bminhtml_minify_with_options(
        input: *const u8,
        len: usize,
        output: *mut u8,
        capacity: usize,
        keep_comments: u8,
    ) -> i32;
}

/// An input size or Blood runtime error.
#[derive(Debug, PartialEq, Eq)]
pub enum Error {
    InputTooLarge,
    MinificationFailed,
}

impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::InputTooLarge => "HTML exceeds 64 MiB",
            Self::MinificationFailed => "minification failed",
        })
    }
}

impl std::error::Error for Error {}

/// Minify raw HTML bytes, up to 64 MiB.
pub fn minify_bytes(input: &[u8]) -> Result<Vec<u8>, Error> {
    minify_bytes_with_options(input, false)
}

/// Minify raw HTML bytes, optionally preserving all comments.
pub fn minify_bytes_with_options(input: &[u8], keep_comments: bool) -> Result<Vec<u8>, Error> {
    if input.len() > MAX_INPUT {
        return Err(Error::InputTooLarge);
    }
    if input.is_empty() {
        return Ok(Vec::new());
    }

    let mut output = vec![0u8; input.len()];
    // Both slices remain valid and disjoint. The trap record belongs to this thread.
    let written = unsafe {
        if bminhtml_runtime_thread_enter() != 0 {
            return Err(Error::MinificationFailed);
        }
        let written = bminhtml_minify_with_options(
            input.as_ptr(),
            input.len(),
            output.as_mut_ptr(),
            output.len(),
            u8::from(keep_comments),
        );
        if bminhtml_runtime_last_trap_code() != 0 {
            return Err(Error::MinificationFailed);
        }
        written
    };
    if written < 0 || written as usize > output.len() {
        return Err(Error::MinificationFailed);
    }
    output.truncate(written as usize);
    Ok(output)
}

/// Minify a UTF-8 HTML string, up to 64 MiB when encoded.
pub fn minify(input: &str) -> Result<String, Error> {
    minify_with_options(input, false)
}

/// Minify a UTF-8 HTML string, optionally preserving all comments.
pub fn minify_with_options(input: &str, keep_comments: bool) -> Result<String, Error> {
    String::from_utf8(minify_bytes_with_options(input.as_bytes(), keep_comments)?)
        .map_err(|_| Error::MinificationFailed)
}
