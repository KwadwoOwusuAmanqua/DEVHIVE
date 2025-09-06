package com.example.tst.util;

import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;

import java.util.*;

public class PistonRunner {

    private static final RestTemplate restTemplate = new RestTemplate();

    // ✅ Normalizes user input to valid Piston language keys
    private static final Map<String, String> LANGUAGE_MAP = Map.ofEntries(
            Map.entry("python", "python"),
            Map.entry("java", "java"),
            Map.entry("c", "c"),
            Map.entry("c++", "c++"), // piston uses "c++"
            Map.entry("cpp", "c++"),
            Map.entry("javascript", "javascript"),
            Map.entry("js", "javascript"),
            Map.entry("typescript", "typescript"),
            Map.entry("go", "go"),
            Map.entry("ruby", "ruby"),
            Map.entry("bash", "bash"),
            Map.entry("csharp", "csharp"),
            Map.entry("cs", "csharp"),
            Map.entry("kotlin", "kotlin"),
            Map.entry("php", "php"));

    // ✅ Fallback versions for common languages
    private static final Map<String, String> FALLBACK_VERSIONS = Map.ofEntries(
            Map.entry("python", "3.10.0"),
            Map.entry("java", "19.0.2"),
            Map.entry("c", "11.2.0"),
            Map.entry("c++", "11.2.0"),
            Map.entry("javascript", "18.15.0"),
            Map.entry("typescript", "5.0.3"),
            Map.entry("go", "1.20.2"),
            Map.entry("ruby", "3.2.2"),
            Map.entry("bash", "5.2.15"),
            Map.entry("csharp", "6.12.0"),
            Map.entry("kotlin", "1.8.20"),
            Map.entry("php", "8.2.3"));

    public static String run(String rawLang, String content) {
        String normalizedLang = LANGUAGE_MAP.get(rawLang.toLowerCase());

        if (normalizedLang == null) {
            return "Error: Language '" + rawLang + "' not supported by Piston.";
        }

        String version = getLatestVersion(normalizedLang);
        if (version == null) {
            // Use fallback version if available
            version = FALLBACK_VERSIONS.get(normalizedLang);
            if (version == null) {
                return "Error: Could not fetch version for language '" + normalizedLang
                        + "' and no fallback available.";
            }
        }

        String url = "https://emkc.org/api/v2/piston/execute";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> payload = new HashMap<>();
        payload.put("language", normalizedLang);
        payload.put("version", version);

        Map<String, String> file = new HashMap<>();
        file.put("name", "main." + getExtension(normalizedLang));
        file.put("content", content);

        payload.put("files", List.of(file));

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

        try {
            ResponseEntity<Map> response = restTemplate.exchange(
                    url, HttpMethod.POST, entity, Map.class);

            Map<String, Object> body = response.getBody();
            if (body != null && body.containsKey("run")) {
                Map<String, Object> run = (Map<String, Object>) body.get("run");
                String stdout = run.getOrDefault("stdout", "").toString();
                String stderr = run.getOrDefault("stderr", "").toString();

                // Return both stdout and stderr if stderr is not empty
                if (!stderr.isEmpty()) {
                    return "STDOUT:\n" + stdout + "\n\nSTDERR:\n" + stderr;
                }
                return stdout;
            } else {
                return "Error: Unexpected response from Piston.";
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "Error: " + e.getMessage();
        }
    }

    // ✅ Improved version detection with better error handling
    private static String getLatestVersion(String lang) {
        try {
            ResponseEntity<List> response = restTemplate.exchange(
                    "https://emkc.org/api/v2/piston/runtimes",
                    HttpMethod.GET,
                    null,
                    List.class);

            List<Map<String, Object>> runtimes = response.getBody();
            if (runtimes != null) {
                for (Map<String, Object> runtime : runtimes) {
                    String pistonLang = runtime.get("language").toString();
                    if (pistonLang.equalsIgnoreCase(lang)) {
                        List<String> versions = (List<String>) runtime.get("versions");
                        if (versions != null && !versions.isEmpty()) {
                            return versions.get(0); // Use first (usually latest)
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Error fetching versions for " + lang + ": " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }

    // ✅ Set file extension based on language
    private static String getExtension(String lang) {
        return switch (lang.toLowerCase()) {
            case "python" -> "py";
            case "java" -> "java";
            case "c" -> "c";
            case "c++" -> "cpp";
            case "javascript" -> "js";
            case "typescript" -> "ts";
            case "go" -> "go";
            case "ruby" -> "rb";
            case "bash" -> "sh";
            case "csharp" -> "cs";
            case "kotlin" -> "kt";
            case "php" -> "php";
            default -> "txt";
        };
    }

    // ✅ Optional: Print all supported languages (for dev only)
    public static void printAllSupportedLanguages() {
        try {
            ResponseEntity<List> response = restTemplate.exchange(
                    "https://emkc.org/api/v2/piston/runtimes",
                    HttpMethod.GET,
                    null,
                    List.class);
            List<Map<String, Object>> runtimes = response.getBody();
            if (runtimes != null) {
                System.out.println("Piston supports:");
                for (Map<String, Object> runtime : runtimes) {
                    System.out.println("• " + runtime.get("language") + " - " + runtime.get("versions"));
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}