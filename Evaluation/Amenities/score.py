"""Recompute the archived amenities evaluation with Python 3.9+."""
import json
from pathlib import Path
from statistics import mean


def load(name):
    return json.loads(Path(__file__).with_name(name + ".json").read_bytes())


def index(rows):
    result = {}
    for row in rows:
        key = row["centre"], row["report"], row["field"]
        if key in result:
            raise ValueError(f"Duplicate list {key}")
        result[key] = None if row["items"] is None else set(row["items"])
    return result


def ratio(a, b):
    return a / b if b else None


def metrics(tp, fp, fn):
    return dict(tp=tp, fp=fp, fn=fn, precision=ratio(tp, tp + fp),
                recall=ratio(tp, tp + fn), f1=ratio(2 * tp, 2 * tp + fp + fn))


def verify(actual, expected):
    for key, value in actual.items():
        target = expected[key]
        if isinstance(value, float) and isinstance(target, float):
            if abs(value - target) < 1e-12:
                continue
        if value != target:
            raise ValueError(f"{key}: calculated {value}, archived {target}")


def main():
    gold = index(load("reference"))
    predictions = index(load("predictions"))
    if predictions.keys() != {k for k, v in gold.items() if v is not None}:
        raise ValueError("Eligible list mismatch")
    pairs = {k: (gold[k], b) for k, b in predictions.items()}
    categories = load("categories")
    vocabulary = {(r["field"], r["item"]) for r in categories}
    if len(vocabulary) != len(categories) or any(
        (k[2], item) not in vocabulary for k, (a, b) in pairs.items() for item in a | b
    ):
        raise ValueError("Invalid category vocabulary")
    calculated = []
    for row in categories:
        field, item = row["field"], row["item"]
        sets = [v for k, v in pairs.items() if k[2] == field]
        tp = sum(item in a & b for a, b in sets)
        fp = sum(item in b - a for a, b in sets)
        fn = sum(item in a - b for a, b in sets)
        counts = metrics(tp, fp, fn)
        verify(dict(counts, eligible=len(sets), support=tp + fn,
                    tn=len(sets) - tp - fp - fn), row)
        calculated.append((field, counts))

    fields = sorted({k[2] for k in gold})
    reports = {k[:2] for k in gold}
    archived = load("results")
    for field in fields + ["overall"]:
        overall = field == "overall"
        sets = [v for k, v in pairs.items() if overall or k[2] == field]
        cats = [c for f, c in calculated if overall or f == field]
        scores = [c["f1"] for c in cats if c["f1"] is not None]
        result = metrics(*(sum(c[key] for c in cats) for key in ("tp", "fp", "fn")))
        j = [len(a & b) / len(a | b) for a, b in sets if a | b]
        empty = len(sets) - len(j)
        exact = [a == b for a, b in sets]
        if overall:
            exact = [all(gold[r + (f,)] == predictions[r + (f,)] for f in fields)
                     for r in reports if all(r + (f,) in pairs for f in fields)]
        result.update(pairs=len(sets), support=sum(map(len, (a for a, b in sets))),
                      macro_f1=mean(scores), defined=len(scores), undefined=len(cats)-len(scores),
                      exact=sum(exact), exact_n=len(exact), exact_ratio=mean(exact),
                      both_empty=empty, jaccard=mean(j + [1] * empty),
                      nonempty_n=len(j), nonempty_jaccard=mean(j))
        verify(result, archived[field])
        print(field, len(sets), "lists", result)


if __name__ == "__main__":
    main()
