#!/usr/bin/env bb
;; Structured Babashka CI Pipeline for Desirable Solutions
;; Configured via build/build.edn

(ns ci
  (:require [babashka.process :as p]
            [clojure.edn :as edn]
            [clojure.java.io :as io]
            [clojure.string :as str]))

(def build-cfg
  (edn/read-string (slurp "build/build.edn")))

(defn run-step! [label dir cmd]
  (println (format "\n==> [%s] %s (cwd=%s)" label (str/join " " cmd) dir))
  (let [res (apply p/shell {:dir dir :continue true} cmd)]
    (when-not (zero? (:exit res))
      (binding [*out* *err*]
        (println (format "FAIL [%s] exited with %d" label (:exit res))))
      (System/exit (:exit res)))
    (println (format "PASS [%s]" label))))

(defn log-obs! [step status msg]
  (when (.exists (io/file (:obs-script build-cfg)))
    (p/shell {:continue true} "bb" (:obs-script build-cfg) "log" "job:00" step "CI-Pipeline" status msg)))

(defn -main [& args]
  (let [src-dir (:source-dir build-cfg)
        love-bin "/home/arepo/.local/bin/love"
        skip-build? (some #{"--quick"} args)]
    (println "=== Desirable Solutions Babashka CI ===")
    (when (.exists (io/file love-bin))
      (run-step! "love-check-job" "." [love-bin "check" (:job-file build-cfg)]))
    (run-step! "gen-conf" src-dir (get-in build-cfg [:commands :gen-conf]))
    (run-step! "check-assets" src-dir (get-in build-cfg [:commands :check-assets]))
    (run-step! "unit-tests" src-dir (get-in build-cfg [:commands :test]))
    (when-not skip-build?
      (run-step! "astro-check" src-dir (get-in build-cfg [:commands :astro-check]))
      (run-step! "astro-build" src-dir (get-in build-cfg [:commands :build])))
    (log-obs! "ci" "done" "Babashka CI pipeline passed")
    (println "\n=== ALL CI GATES PASSED ===")))

(apply -main *command-line-args*)
