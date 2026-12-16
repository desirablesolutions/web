#!/usr/bin/env bb
;; Agent Observability SQLite CLI (.agents/db/observe.bb)
;; Logs and queries agent thoughts and job runs in .agents/db/thoughts.sqlite.

(ns observe
  (:require [babashka.process :as p]
            [clojure.java.io :as io]
            [clojure.string :as str]))

(def sqlite-bin "/usr/bin/sqlite3")

(defn db-path []
  (let [here (io/file ".agents/db/thoughts.sqlite")]
    (.getAbsolutePath here)))

(defn- sql-quote [s]
  (str "'" (str/replace (str (or s "")) "'" "''") "'"))

(defn- run-sql! [sql]
  (let [f (io/file (db-path))]
    (when-let [parent (.getParentFile f)]
      (.mkdirs parent))
    (let [{:keys [exit out err]} (p/shell {:out :string :err :string :continue true}
                                          sqlite-bin (db-path) sql)]
      (when-not (zero? exit)
        (binding [*out* *err*]
          (println "sqlite3 error:" err))
        (System/exit exit))
      out)))

(defn init! []
  (run-sql!
   (str "CREATE TABLE IF NOT EXISTS agent_thoughts ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, "
        "job_id TEXT, step_id TEXT, agent_role TEXT, "
        "status TEXT, thought TEXT, metadata TEXT, "
        "created_at TEXT DEFAULT (datetime('now')));"
        "CREATE TABLE IF NOT EXISTS job_runs ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, "
        "job_file TEXT, job_id TEXT, status TEXT, summary TEXT, "
        "started_at TEXT DEFAULT (datetime('now')), finished_at TEXT);"))
  (println "Initialized" (db-path)))

(defn log-thought! [job-id step-id role status thought & [metadata]]
  (init!)
  (run-sql!
   (format "INSERT INTO agent_thoughts (job_id, step_id, agent_role, status, thought, metadata) VALUES (%s, %s, %s, %s, %s, %s);"
           (sql-quote job-id) (sql-quote step-id) (sql-quote role)
           (sql-quote status) (sql-quote thought) (sql-quote (or metadata "{}"))))
  (println (format "[obs] logged thought for %s/%s (%s)" job-id step-id role)))

(defn view-thoughts! [& [job-id limit]]
  (init!)
  (let [lim (or limit "20")
        where (if (and job-id (not (str/blank? job-id)) (not= job-id "all"))
                (str "WHERE job_id = " (sql-quote job-id) " ")
                "")
        out (run-sql! (str "SELECT id, created_at, job_id, step_id, agent_role, status, thought "
                           "FROM agent_thoughts " where "ORDER BY id DESC LIMIT " lim ";"))]
    (if (str/blank? out)
      (println "(no agent thoughts recorded yet)")
      (println out))))

(defn -main [& args]
  (let [[cmd & rest-args] args]
    (case cmd
      "init" (init!)
      "log"  (apply log-thought! rest-args)
      "view" (apply view-thoughts! rest-args)
      (do
        (println "Usage: bb .agents/db/observe.bb <init|log|view>")
        (println "  init")
        (println "  log <job_id> <step_id> <role> <status> <thought> [metadata]")
        (println "  view [job_id|all] [limit]")))))

(apply -main *command-line-args*)
