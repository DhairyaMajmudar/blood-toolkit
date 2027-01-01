#include <node_api.h>
#include <stdbool.h>
#include <stdint.h>
#include <string.h>
#include "bminhtml.h"

static napi_value minify_error(napi_env env, const char *message) {
    napi_throw_error(env, NULL, message);
    return NULL;
}

static napi_value minify_bytes(napi_env env, napi_callback_info info) {
    size_t argc = 3;
    napi_value args[3];
    napi_typedarray_type kind;
    napi_value input_buffer;
    void *input;
    size_t length;
    bool keep_comments, compact, ordinary_buffer;
    if (napi_get_cb_info(env, info, &argc, args, NULL, NULL) != napi_ok || argc != 3 ||
        napi_get_typedarray_info(env, args[0], &kind, &length, &input, &input_buffer, NULL) != napi_ok ||
        kind != napi_uint8_array ||
        napi_get_value_bool(env, args[1], &keep_comments) != napi_ok ||
        napi_get_value_bool(env, args[2], &compact) != napi_ok) {
        napi_throw_type_error(env, NULL, "Expected a Uint8Array and two boolean options");
        return NULL;
    }
    if (length > 64 * 1024 * 1024) {
        napi_throw_range_error(env, NULL, "HTML exceeds 64 MiB");
        return NULL;
    }
    if (napi_is_arraybuffer(env, input_buffer, &ordinary_buffer) != napi_ok) {
        return minify_error(env, "Could not access the input buffer");
    }
    // Other threads can change a shared buffer during the call.
    if (!ordinary_buffer) {
        napi_value fallback;
        return napi_get_undefined(env, &fallback) == napi_ok ? fallback : NULL;
    }

    napi_value backing, result;
    void *output;
    if (napi_create_arraybuffer(env, length, &output, &backing) != napi_ok) {
        return minify_error(env, "Could not allocate the output buffer");
    }

    int32_t written = 0;
    if (length != 0) {
        if (bminhtml_runtime_thread_enter() != 0) return minify_error(env, "Could not initialize the Blood runtime");
        written = compact
            ? bminhtml_minify_compact(input, length, output, length, keep_comments)
            : bminhtml_minify_with_options(input, length, output, length, keep_comments);
        if (bminhtml_runtime_last_trap_code() != 0) written = -1;
        bminhtml_runtime_thread_leave();
    }
    if (written < 0 || (size_t)written > length) {
        return minify_error(env, "Minification failed");
    }

    size_t size = (size_t)written;
    if (size != length) {
        // Managed ArrayBuffers keep the returned bytes transferable to workers.
        void *destination;
        if (napi_create_arraybuffer(env, size, &destination, &backing) != napi_ok) {
            return minify_error(env, "Could not allocate the final output buffer");
        }
        if (size != 0) memcpy(destination, output, size);
    }
    if (napi_create_typedarray(env, napi_uint8_array, size, backing, 0, &result) != napi_ok) {
        return minify_error(env, "Could not return the output buffer");
    }
    return result;
}

NAPI_MODULE_INIT() {
    napi_value minify;
    if (napi_create_function(env, "minifyBytes", NAPI_AUTO_LENGTH, minify_bytes, NULL, &minify) != napi_ok ||
        napi_set_named_property(env, exports, "minifyBytes", minify) != napi_ok) {
        return minify_error(env, "Could not initialize bminhtml");
    }
    return exports;
}
