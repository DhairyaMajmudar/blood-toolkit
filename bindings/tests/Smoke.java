import io.github.dhairyamajmudar.bminhtml.Bminhtml;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.concurrent.Executors;

class Smoke {
    public static void main(String[] args) throws Exception {
        String input = "<p   class=tag>héllo</p><!-- skip -->";
        String expected = "<p class=tag>héllo</p>";
        assert Bminhtml.minify(input).equals(expected);
        assert Arrays.equals(Bminhtml.minify(input.getBytes(StandardCharsets.UTF_8)),
                             expected.getBytes(StandardCharsets.UTF_8));
        byte[] raw = {(byte)0xff, 0};
        assert Arrays.equals(Bminhtml.minify(raw), raw);
        assert Bminhtml.minify("<!-- skip -->").isEmpty();
        assert Bminhtml.minify(input, true).equals(expected + "<!-- skip -->");
        assert Bminhtml.minify("").isEmpty();
        try {
            Bminhtml.minify(new byte[64 * 1024 * 1024 + 1]);
            throw new AssertionError("Accepted oversized input");
        } catch (IllegalArgumentException expectedError) {
            assert expectedError.getMessage().contains("64 MiB");
        }
        var workers = Executors.newFixedThreadPool(2);
        try {
            var first = workers.submit(() -> Bminhtml.minify(input));
            var second = workers.submit(() -> Bminhtml.minify(input));
            assert first.get().equals(expected) && second.get().equals(expected);
        } finally {
            workers.shutdown();
        }
    }
}
