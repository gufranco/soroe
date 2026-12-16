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

#### Scenario: Full MAME list

- GIVEN a 269 MB MAME-shaped DAT with 125,000 machines
- WHEN it is read
- THEN the file is requested in slices of at most 1 MiB, and every machine is read

### Requirement: The table MUST stay at 60 frames per second with 100,000 rows

#### Scenario: Scrolling a large DAT

- GIVEN a DAT with 100,000 ROMs loaded in Chromium
- WHEN the user scrolls the table
- THEN no frame takes longer than 25 ms and fewer than 80 rows exist in the page at any time

### Requirement: The search MUST narrow the rows to games, ROMs and checksums containing the text, ignoring case

#### Scenario: Search by CRC32

- GIVEN a loaded DAT
- WHEN the user types a CRC32 in upper case
- THEN only the rows holding that CRC32 remain, and the count reads `1 of N rows`
