# Simulated Puentes study data (invented for teaching).
# Run from the repository root:  Rscript data/make_data.R
# Writes data/puentes_students.csv (one row per interviewed student) and
# data/puentes_segments.csv (one row per coded interview segment).
set.seed(2026)

codebook <- data.frame(
  category = rep(c("Protecting the family", "Bridge adults", "Help in public view",
                   "Words from home", "Coping on my own"), times = c(7, 5, 6, 6, 6)),
  code = c(
    "handle it", "not a burden", "family business stays home", "betraying family", "parents already stressed", "respeto for elders", "fear for family's safety",
    "tia as confidant", "older sibling", "coach or teacher I trust", "named the feeling for me", "someone who gets it",
    "English-only counselor", "public sign-in", "friends will see", "called out of class", "counselor doesn't know my culture", "parent consent forms",
    "nervios", "estres in Spanish", "in our family too", "told mom about the class", "grandma's remedies", "faith as support",
    "pray and stay busy", "music and headphones", "sleep problems", "keeping grades up", "online videos about anxiety", "just push through"))
# how common each code is (some codes almost everyone mentions, some are rare)
codebook$base <- c(.80, .70, .55, .30, .60, .25, .10,
                   .45, .35, .30, .25, .20,
                   .50, .55, .60, .20, .30, .15,
                   .40, .35, .40, .30, .15, .25,
                   .55, .35, .45, .30, .20, .50)

n <- 18
names_ <- c("Itzel", "Daniela", "Marco", "Jaylen", "Ximena", "Andres", "Lupita", "Kevin", "Yaretzi",
            "Brian", "Alondra", "Diego", "Camila", "Josue", "Mariana", "Emilio", "Valeria", "Adrian")
students <- data.frame(
  id = sprintf("P%02d", 1:n),
  pseudonym = names_,
  gender = c("girl", "girl", "boy", "boy", "girl", "boy", "girl", "boy", "girl", "boy", "girl", "boy", "girl", "boy", "girl", "boy", "girl", "boy"),
  home_language = sample(c("Spanish", "Spanish and English", "Mixteco and Spanish"), n, TRUE, prob = c(.55, .35, .10)),
  oldest_child = sample(c("yes", "no"), n, TRUE, prob = c(.45, .55)),
  used_counseling = sample(c("yes", "no"), n, TRUE, prob = c(.3, .7))
)
students$stigma_pre <- round(pmin(5, pmax(1, rnorm(n, 3.4, .5))), 1)
students$stigma_post <- round(pmin(5, pmax(1, students$stigma_pre - rnorm(n, .5, .3))), 1)
students$sought_help <- ifelse(students$used_counseling == "yes" | runif(n) < .1, "yes", "no")

rows <- list()
for (i in 1:n) {
  p <- codebook$base
  # students who used counseling mention bridge adults more and public barriers less
  if (students$used_counseling[i] == "yes") {
    p[codebook$category == "Bridge adults"] <- pmin(.95, p[codebook$category == "Bridge adults"] + .3)
    p[codebook$category == "Help in public view"] <- p[codebook$category == "Help in public view"] * .6
  }
  if (students$home_language[i] != "Spanish and English") p[codebook$code == "English-only counselor"] <- .85
  got <- which(runif(nrow(codebook)) < p)
  for (k in got) {
    reps <- 1 + rpois(1, 0.6)
    for (r in seq_len(reps)) rows[[length(rows) + 1]] <- data.frame(id = students$id[i], code = codebook$code[k], category = codebook$category[k])
  }
}
segments <- do.call(rbind, rows)
segments <- segments[order(segments$id, runif(nrow(segments))), ]
segments$segment <- ave(seq_len(nrow(segments)), segments$id, FUN = seq_along)
segments <- segments[, c("id", "segment", "code", "category")]
rownames(segments) <- NULL

write.csv(students, "data/puentes_students.csv", row.names = FALSE)
write.csv(segments, "data/puentes_segments.csv", row.names = FALSE)
cat("students:", nrow(students), " segments:", nrow(segments), " codes used:", length(unique(segments$code)), "\n")
