# Shared setup and diagram helpers for every chapter (sourced by each chapter's setup chunk).
suppressMessages({ library(ggplot2); library(dplyr); library(tidyr) })
theme_set(theme_minimal(base_size = 18) + theme(panel.grid.minor = element_blank()))
blue <- "#459db9"; orange <- "#ee9040"; green <- "#00854d"; grey <- "#adb5bd"; purple <- "#7a5af0"; red <- "#c2185b"
pal <- c(blue, orange, green, purple, red, "#8a6d3b", "#2f6fe0")
f <- function(x, k = 2) formatC(x, format = "f", digits = k)
wrap <- function(x, w = 16) vapply(x, function(s) paste(strwrap(s, w), collapse = "\n"), "")

blank <- theme_void(base_size = 16) + theme(plot.margin = margin(6, 6, 6, 6))

# Boxes in a row joined by arrows: flow(c("A", "B", "C"))
flow <- function(labels, fills = NULL, sub = NULL, w = 14, size = 4.6) {
  k <- length(labels); if (is.null(fills)) fills <- rep(blue, k)
  d <- data.frame(x = seq_len(k) * 2, y = 0, lab = wrap(labels, w), fill = fills)
  g <- ggplot(d) +
    geom_segment(data = d[-k, ], aes(x = x + .78, xend = x + 1.22, y = 0, yend = 0), arrow = arrow(length = unit(.22, "cm"), type = "closed"), colour = "#555555", linewidth = .7) +
    geom_label(aes(x, y, label = lab, fill = fill), colour = "white", size = size, label.padding = unit(.55, "lines"), label.r = unit(.3, "lines"), fontface = "bold", lineheight = .95) +
    scale_fill_identity() + coord_cartesian(xlim = c(1, 2 * k + 1), ylim = c(-1.2, 1.2)) + blank
  if (!is.null(sub)) g <- g + geom_text(data = data.frame(x = seq_len(k) * 2, y = -.95, s = wrap(sub, 18)), aes(x, y, label = s), size = 3.6, colour = "#555555", lineheight = .95)
  g
}

# Stacked levels from bottom to top: ladder(c("bottom", "middle", "top"))
ladder <- function(labels, notes = NULL, fills = NULL, w = 30) {
  k <- length(labels); if (is.null(fills)) fills <- colorRampPalette(c(blue, purple))(k)
  d <- data.frame(y = seq_len(k), lab = wrap(labels, w), fill = fills)
  g <- ggplot(d) + geom_label(aes(1, y, label = lab, fill = fill), colour = "white", size = 4.8, fontface = "bold", label.padding = unit(.55, "lines"), lineheight = .95) +
    geom_segment(data = d[-k, ], aes(x = 1, xend = 1, y = y + .3, yend = y + .7), arrow = arrow(length = unit(.2, "cm"), type = "closed"), colour = "#555555") +
    scale_fill_identity() + coord_cartesian(xlim = c(.2, 3.2), ylim = c(.5, k + .5)) + blank
  if (!is.null(notes)) g <- g + geom_text(data = data.frame(y = seq_len(k), s = wrap(notes, 30)), aes(1.75, y, label = s), hjust = 0, size = 4, colour = "#444444", lineheight = .95)
  g
}

# A continuum with labelled stops: spectrum(c("a", "b", "c"), "left end", "right end")
spectrum <- function(labels, left = "", right = "", notes = NULL, col = blue) {
  k <- length(labels); x <- seq(0, 10, length.out = k)
  g <- ggplot() + annotate("segment", x = -.6, xend = 10.6, y = 0, yend = 0, colour = col, linewidth = 2.2, arrow = arrow(ends = "both", length = unit(.3, "cm"), type = "closed")) +
    annotate("point", x = x, y = 0, size = 6, colour = col) +
    annotate("text", x = x, y = .55, label = wrap(labels, 14), size = 4.3, fontface = "bold", lineheight = .95, vjust = 0) +
    annotate("text", x = c(-.6, 10.6), y = -.5, label = c(left, right), size = 3.9, colour = "#555555", hjust = c(0, 1)) +
    coord_cartesian(xlim = c(-1.2, 11.2), ylim = c(-1.6, 1.9)) + blank
  if (!is.null(notes)) g <- g + annotate("text", x = x, y = -1.15, label = wrap(notes, 18), size = 3.5, colour = "#555555", lineheight = .95)
  g
}

# Labelled circles in a 2-D map, e.g. methodologies by focus: bubbles(df with x, y, lab, fill)
bubbles <- function(d, xlab = "", ylab = "") {
  ggplot(d, aes(x, y)) + geom_label(aes(label = wrap(lab, 14), fill = fill), colour = "white", fontface = "bold", size = 4.2, label.padding = unit(.5, "lines"), lineheight = .95) +
    scale_fill_identity() + labs(x = xlab, y = ylab) + coord_cartesian(xlim = c(-.2, 10.2), ylim = c(-.2, 10.2)) +
    theme_minimal(base_size = 16) + theme(axis.text = element_blank(), panel.grid = element_blank(), axis.line = element_line(colour = "#888888", arrow = arrow(length = unit(.25, "cm"), type = "closed")))
}
