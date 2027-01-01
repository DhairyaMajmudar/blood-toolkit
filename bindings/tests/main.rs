fn main() -> Result<(), Box<dyn std::error::Error>> {
    let input = "<p   class=tag>héllo</p><!-- skip -->";
    let expected = "<p class=tag>héllo</p>";
    assert_eq!(bminhtml::minify(input)?, expected);
    assert_eq!(
        bminhtml::minify_bytes(input.as_bytes())?,
        expected.as_bytes()
    );
    assert_eq!(bminhtml::minify_bytes(&[0xff, 0x00])?, [0xff, 0x00]);
    assert_eq!(bminhtml::minify("<!-- skip -->")?, "");
    assert_eq!(
        bminhtml::minify_with_options(input, true)?,
        format!("{expected}<!-- skip -->")
    );
    assert_eq!(bminhtml::minify("")?, "");
    assert_eq!(
        bminhtml::minify_bytes(&vec![0; 64 * 1024 * 1024 + 1]),
        Err(bminhtml::Error::InputTooLarge)
    );
    std::thread::scope(|scope| {
        for _ in 0..4 {
            scope.spawn(|| {
                for _ in 0..100 {
                    assert_eq!(bminhtml::minify(input).unwrap(), expected);
                }
            });
        }
    });
    Ok(())
}
