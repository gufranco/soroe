# DAT reading

What the page does with a DAT the user hands it.

## Requirements

### Requirement: The page MUST read a Logiqx XML DAT in a worker and show its header, counts and rows

#### Scenario: Logiqx with header attributes

- GIVEN a Logiqx DAT whose header sets `forcemerging="full"` and `header="nes.xml"`
- WHEN the user chooses it or drops it anywhere on the page
- THEN the summary shows the name, description, version, author, game, ROM and disk counts, the merging mode Merged and the header rule nes.xml
- AND the table lists one row per ROM and disk, with size, CRC32, MD5 and SHA-1

#### Scenario: MAME listxml root

- GIVEN a DAT whose root element is `mame` and whose sets are `machine` elements
- WHEN the user chooses it
- THEN every machine appears as a game, and elements outside the Logiqx DTD are ignored

#### Scenario: More than one file dropped

- GIVEN two files
- WHEN the user drops both at once
- THEN the page asks for one DAT at a time and reads neither

### Requirement: The page MUST name the file and the line where reading stopped and load nothing from a broken DAT

#### Scenario: Invalid attribute value

- GIVEN a DAT whose third line holds `<rom name="a.gb" size="big"/>`
- WHEN the user chooses it
- THEN the status reads `broken.dat, line 3: invalid value: rom size="big"` and no summary or table is shown

#### Scenario: Text DAT

- GIVEN a ClrMamePro text DAT
- WHEN the user chooses it
- THEN the status names the file, line 1, and says text DATs are not supported yet

### Requirement: The page MUST read a DAT in bounded slices whatever its size or the browser

#### Scenario: Full MAME list in every engine

- GIVEN a MAME listxml over 300 MB with 140,000 machines and 840,000 ROMs
- WHEN the user chooses it in Chromium, Firefox or WebKit
- THEN the page answers a language change while the file is still being read
- AND the status reports 140,000 games and 840,000 ROMs
- AND scrolling the table to the end shows the last machine

#### Scenario: Slices

- GIVEN a file of any size
- WHEN it is read
- THEN it is requested in slices of at most 1 MiB

### Requirement: The table MUST stay at 60 frames per second with 100,000 rows

#### Scenario: Scrolling a large DAT

- GIVEN a DAT with 100,000 ROMs loaded in Chromium
- WHEN the user scrolls the table
- THEN no frame takes longer than 25 ms and fewer than 80 rows exist in the page at any time

#### Scenario: More rows than an engine can lay out

- GIVEN a DAT with 840,000 ROMs, more rows than fit in the tallest element Firefox lays out
- WHEN the user scrolls the table to the end
- THEN the last row is shown at the bottom of the table

### Requirement: The search MUST narrow the rows to games, ROMs and checksums containing the text, ignoring case

#### Scenario: Search by CRC32

- GIVEN a loaded DAT
- WHEN the user types a CRC32 in upper case
- THEN only the rows holding that CRC32 remain, and the count reads `1 of N rows`
