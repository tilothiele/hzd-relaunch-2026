#!/bin/bash


#!/usr/bin/env python3

import sys
import pandas as pd
import html


def load_csv(filename):
    df = pd.read_csv(filename, dtype=str).fillna("")

    if len(df.columns) == 0:
        raise ValueError(f"No columns found in {filename}")

    # Erste Spalte als eindeutigen Schlüssel verwenden
    key = df.columns[0]

    # Zeilen mit leerem Schlüssel separat behandeln
    empty = df[key].str.strip() == ""

    empty_rows = df[empty].copy()
    df = df[~empty].copy()

    for index in empty_rows.index:
        print(
            f"WARNING: {filename}: Row {index + 2}: "
            f"empty key - included in diff"
        )

    # Alle Zeilen mit doppeltem Schlüssel ignorieren
    duplicates = df[key].duplicated(keep=False)

    for index in df[duplicates].index:
        print(
            f"WARNING: {filename}: Row {index + 2}: "
            f"duplicate key '{df.loc[index, key]}' - ignored"
        )

    df = df[~duplicates].copy()

    return df.set_index(key), empty_rows


def main():

    args = sys.argv[1:]

    show_all = False

    if "-a" in args:
        show_all = True
        args.remove("-a")

    if len(args) != 3:
        print(
            f"Usage: {sys.argv[0]} [-a] "
            "<input-file1> <input-file2> <output-file>"
        )
        sys.exit(1)

    file1, file2, output_file = args

    try:
        df1, empty1 = load_csv(file1)
        df2, empty2 = load_csv(file2)

    except Exception as e:
        print(f"ERROR: {e}")
        sys.exit(1)

    # Spaltenstruktur überprüfen
    if list(df1.columns) != list(df2.columns):
        print("ERROR: CSV files have different column structures.")
        sys.exit(1)

    columns = list(df1.columns)
    key_name = str(df1.index.name)

    css = """
    body {
        font-family: Arial, sans-serif;
        margin: 20px;
    }

    table {
        border-collapse: collapse;
        width: 100%;
    }

    th, td {
        border: 1px solid #ccc;
        padding: 8px;
        text-align: left;
        vertical-align: top;
    }

    th {
        background: #eee;
        position: sticky;
        top: 0;
    }

    .changed-row-key {
        background: #ffcc80;
        font-weight: bold;
    }

    .changed-old {
        background: #ffcccc;
        padding: 4px;
    }

    .changed-new {
        background: #ccffcc;
        padding: 4px;
    }

    .added {
        background: #ccffcc;
    }

    .deleted {
        background: #ffcccc;
    }

    .empty-key {
        background: #eeeeee;
    }

    .unchanged {
        background: #ffffff;
    }
    """

    result = [
        "<!DOCTYPE html>",
        '<html lang="de">',
        "<head>",
        '<meta charset="UTF-8">',
        "<title>CSV Diff</title>",
        f"<style>{css}</style>",
        "</head>",
        "<body>",
        "<h2>CSV Diff</h2>",
        "<p>",
        "<span style='background:#ffcc80;padding:5px'>",
        "Orange: geänderter Datensatz</span> ",
        "<span style='background:#ffcccc;padding:5px'>",
        "Rot: alter Wert / gelöschter Datensatz</span> ",
        "<span style='background:#ccffcc;padding:5px'>",
        "Grün: neuer Wert / neuer Datensatz</span> ",
        "<span style='background:#eeeeee;padding:5px'>",
        "Hellgrau: leere erste Spalte</span>",
        "</p>",
        "<table>",
        "<thead>",
        "<tr>",
        f"<th>{html.escape(key_name)}</th>"
    ]

    result.extend(
        f"<th>{html.escape(str(col))}</th>"
        for col in columns
    )

    result.extend([
        "</tr>",
        "</thead>",
        "<tbody>"
    ])

    changed_rows = 0
    unchanged_rows = 0
    added_rows = 0
    deleted_rows = 0
    changed_cells = 0
    empty_key_rows = 0

    # Zeilen mit leerem Schlüssel separat anzeigen
    for empty_df in (empty1, empty2):
        for _, row in empty_df.iterrows():

            result.append('<tr class="empty-key">')

            result.append("<td></td>")

            for col in columns:
                result.append(
                    f"<td>{html.escape(str(row[col]))}</td>"
                )

            result.append("</tr>")
            empty_key_rows += 1

    # Alle Schlüssel aus beiden Dateien
    all_keys = sorted(set(df1.index) | set(df2.index))

    for row_key in all_keys:

        old = df1.loc[row_key] if row_key in df1.index else None
        new = df2.loc[row_key] if row_key in df2.index else None

        # Neuer Datensatz
        if old is None:

            result.append("<tr>")

            result.append(
                f"<td><b>{html.escape(str(row_key))}</b></td>"
            )

            for col in columns:
                result.append(
                    f'<td class="added">'
                    f'{html.escape(new[col])}</td>'
                )

            result.append("</tr>")
            added_rows += 1
            continue

        # Gelöschter Datensatz
        if new is None:

            result.append("<tr>")

            result.append(
                f"<td><b>{html.escape(str(row_key))}</b></td>"
            )

            for col in columns:
                result.append(
                    f'<td class="deleted">'
                    f'{html.escape(old[col])}</td>'
                )

            result.append("</tr>")
            deleted_rows += 1
            continue

        # Vorhandene Datensätze vergleichen
        changed = [
            col for col in columns
            if old[col] != new[col]
        ]

        # Unveränderte Datensätze nur mit -a anzeigen
        if not changed:

            unchanged_rows += 1

            if not show_all:
                continue

            result.append('<tr class="unchanged">')

            result.append(
                f"<td>{html.escape(str(row_key))}</td>"
            )

            for col in columns:
                result.append(
                    f"<td>{html.escape(new[col])}</td>"
                )

            result.append("</tr>")
            continue

        changed_rows += 1
        changed_cells += len(changed)

        result.append("<tr>")

        # Schlüsselzelle orange markieren
        result.append(
            f'<td class="changed-row-key">'
            f'<b>{html.escape(str(row_key))}</b></td>'
        )

        for col in columns:

            if col in changed:

                result.append(
                    f'<td>'
                    f'<div class="changed-old">'
                    f'{html.escape(old[col])}'
                    f'</div>'
                    f'<div class="changed-new">'
                    f'{html.escape(new[col])}'
                    f'</div>'
                    f'</td>'
                )

            else:

                result.append(
                    f'<td>{html.escape(new[col])}</td>'
                )

        result.append("</tr>")

    result.extend([
        "</tbody>",
        "</table>",
        "<h3>Zusammenfassung</h3>",
        "<ul>",
        f"<li>Geänderte Datensätze: {changed_rows}</li>",
        f"<li>Geänderte Zellen: {changed_cells}</li>",
        f"<li>Neue Datensätze: {added_rows}</li>",
        f"<li>Gelöschte Datensätze: {deleted_rows}</li>",
        f"<li>Unveränderte Datensätze: {unchanged_rows}</li>",
        f"<li>Zeilen mit leerem Schlüssel: {empty_key_rows}</li>",
        "</ul>",
        "</body>",
        "</html>"
    ])

    # HTML-Datei schreiben
    try:
        with open(output_file, "w", encoding="utf-8") as f:
            f.write("\n".join(result))

    except Exception as e:
        print(f"ERROR writing output file: {e}")
        sys.exit(1)

    print(f"Diff written to: {output_file}")
    print(f"Changed rows: {changed_rows}")
    print(f"Changed cells: {changed_cells}")
    print(f"Added rows: {added_rows}")
    print(f"Deleted rows: {deleted_rows}")
    print(f"Unchanged rows: {unchanged_rows}")
    print(f"Empty-key rows: {empty_key_rows}")


if __name__ == "__main__":
    main()

