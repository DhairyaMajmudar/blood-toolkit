#include <jni.h>
#include <stdlib.h>
#include "bminhtml.h"

JNIEXPORT jint JNICALL Java_io_github_dhairyamajmudar_bminhtml_Bminhtml_minifyInto(
    JNIEnv *env, jclass type, jbyteArray input, jbyteArray output, jboolean keep_comments
) {
    (void)type;
    jsize input_length = (*env)->GetArrayLength(env, input);
    jsize output_length = (*env)->GetArrayLength(env, output);
    // Copy bytes because the caller can hold a reference to the input array.
    jbyte *source = malloc((size_t)input_length);
    if (!source) {
        return -1;
    }
    (*env)->GetByteArrayRegion(env, input, 0, input_length, source);
    if ((*env)->ExceptionCheck(env)) {
        free(source);
        return -1;
    }
    jbyte *destination = (*env)->GetByteArrayElements(env, output, NULL);
    if (!destination) {
        free(source);
        return -1;
    }

    jint written = -1;
    if (bminhtml_runtime_thread_enter() == 0) {
        written = bminhtml_minify_with_options((const uint8_t *)source, input_length,
                                              (uint8_t *)destination, output_length, keep_comments);
        if (bminhtml_runtime_last_trap_code() != 0) {
            written = -1;
        }
        // A JVM class loader can unload this library while its worker threads live on.
        bminhtml_runtime_thread_leave();
    }

    (*env)->ReleaseByteArrayElements(env, output, destination, written < 0 ? JNI_ABORT : 0);
    free(source);
    return written;
}
