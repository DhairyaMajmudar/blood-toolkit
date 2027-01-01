package io.github.dhairyamajmudar.bminhtml;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.Locale;

/** In-process HTML minification with the Blood bminhtml core. */
public final class Bminhtml {
    private static final int MAX_INPUT = 64 * 1024 * 1024;

    private Bminhtml() {}

    static {
        String operatingSystem = System.getProperty("os.name").toLowerCase(Locale.ROOT);
        String arch = System.getProperty("os.arch");
        String platform = operatingSystem.startsWith("mac") ? "macos" : operatingSystem;
        String library = System.mapLibraryName("bminhtml_jni");
        String resource = "/native/" + platform + "-" + arch + "/" + library;

        try (InputStream nativeLibrary = Bminhtml.class.getResourceAsStream(resource)) {
            if (nativeLibrary == null) {
                throw new UnsatisfiedLinkError("bminhtml package lacks a Blood library for " + platform + "-" + arch);
            }
            Path file = Files.createTempFile("bminhtml-", "-" + library);
            file.toFile().deleteOnExit();
            try (OutputStream destination = Files.newOutputStream(file)) {
                nativeLibrary.transferTo(destination);
            }
            System.load(file.toAbsolutePath().toString());
        } catch (IOException error) {
            throw new ExceptionInInitializerError(error);
        }
    }

    /** Minify a UTF-8 HTML string, up to 64 MiB when encoded. */
    public static String minify(String input) {
        return minify(input, false);
    }

    /** Minify a UTF-8 HTML string, optionally preserving all comments. */
    public static String minify(String input, boolean keepComments) {
        checkLength(input.length());
        return new String(minify(input.getBytes(StandardCharsets.UTF_8), keepComments), StandardCharsets.UTF_8);
    }

    /** Minify raw HTML bytes, up to 64 MiB. The output has its own storage. */
    public static byte[] minify(byte[] input) {
        return minify(input, false);
    }

    /** Minify raw HTML bytes, optionally preserving all comments. */
    public static byte[] minify(byte[] input, boolean keepComments) {
        checkLength(input.length);
        byte[] output = new byte[input.length];
        if (input.length == 0) {
            return output;
        }
        int written = minifyInto(input, output, keepComments);
        if (written < 0 || written > output.length) {
            throw new IllegalStateException("Minification failed");
        }
        return written == output.length ? output : Arrays.copyOf(output, written);
    }

    private static void checkLength(int length) {
        if (length > MAX_INPUT) {
            throw new IllegalArgumentException("HTML exceeds 64 MiB");
        }
    }

    private static native int minifyInto(byte[] input, byte[] output, boolean keepComments);
}
