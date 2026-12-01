package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

func main() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Fatal("DATABASE_URL is required")
	}
	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := db.PingContext(ctx); err != nil {
		log.Fatal(err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("GET /api/issues", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()

		rows, err := db.QueryContext(ctx, "SELECT id, title, description, category, status, priority, reporter_email, created_at FROM issues ORDER BY created_at DESC LIMIT 100")
		if err != nil {
			writeError(w, http.StatusInternalServerError, "could not retrieve issues")
			return
		}
		defer rows.Close()

		items := make([]map[string]any, 0)
		for rows.Next() {
			var id int64
			var title, description, category, status, priority, reporter string
			var createdAt time.Time
			if err := rows.Scan(&id, &title, &description, &category, &status, &priority, &reporter, &createdAt); err != nil {
				writeError(w, http.StatusInternalServerError, "could not read issue data")
				return
			}
			items = append(items, map[string]any{
				"id": id, "title": title, "description": description,
				"category": category, "status": status, "priority": priority,
				"reporter_email": reporter, "created_at": createdAt,
			})
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "could not finish reading issues")
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"issues": items})
	})

	server := &http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	log.Printf("CampusFix API listening on %s", server.Addr)
	log.Fatal(server.ListenAndServe())
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}
