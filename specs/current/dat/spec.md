# DAT reading

What the page does with a DAT the user hands it.

## Requirements

### Requirement: The page MUST read a Logiqx XML DAT in a worker and show its header, counts and rows

#### Scenario: Logiqx with header attributes

- GIVEN a Logiqx DAT whose header sets `forcemerging="full"` and `header="nes.xml"`
- WHEN the user chooses it or drops it anywhere on the page
- THEN the summary shows the name, description, version, author, game, ROM and disk counts, the merging mode Merged, the header rule nes.xml and the text encoding
- AND the table lists one row per ROM and disk, with size, CRC32, MD5 and SHA-1

#### Scenario: MAME listxml root

- GIVEN a DAT whose root element is `mame` and whose sets are `machine` elements
- WHEN the user chooses it
- THEN every machine appears as a game, and elements outside the Logiqx DTD are ignored

#### Scenario: More than one file dropped

- GIVEN two files
- WHEN the user drops both at once
- THEN the page asks for one DAT at a time and reads neither

### Requirement: The page MUST read a ClrMamePro text DAT the same way it reads a Logiqx DAT

#### Scenario: Same DAT in both formats

- GIVEN the same DAT written once as Logiqx XML and once as ClrMamePro text
- WHEN the user chooses the text one
- THEN the summary and the table show what they show for the XML one

#### Scenario: ClrMamePro ROM flags and resources

- GIVEN a text DAT with a `rom ( ... flags baddump )`, a ROM marked with a bare `nodump`, and a `resource` block
- WHEN the user chooses it
- THEN the first ROM is a bad dump, the second has no dump, and the resource is a BIOS set

#### Scenario: Loose shapes in published text DATs

- GIVEN a text DAT with a ROM that has no size or name, a CRC32 missing its leading zero, a description holding `\"` escaped quotes, and an unquoted name such as `Puzzle(v2.1)`
- WHEN the user chooses it
- THEN the DAT loads, the CRC32 reads as eight digits with the zero restored, the description shows the quotes, and the name keeps its parentheses

### Requirement: The page MUST read a RomCenter DAT and show its header, counts and rows

#### Scenario: RomCenter 2 DAT

- GIVEN a RomCenter DAT with `[CREDITS]`, `[DAT]`, `[EMULATOR]` and `[GAMES]` sections, `split=0` and `merge=0`, saved in Windows-1252
- WHEN the user chooses it
- THEN the summary shows the emulator refname as the name, its version as the description, the credits version and author, the counts, the merging mode Non-merged and the text encoding
- AND the table lists every ROM line, grouped into games by game name, with size and CRC32

#### Scenario: Clones, merges and resources

- GIVEN ROM lines whose parent name differs from the game name, with a romof and a merge name, and ROM lines in a `[RESOURCES]` section
- WHEN the user chooses the DAT
- THEN the clone names its parent, its ROM carries the merge name, and each resource is a BIOS set

#### Scenario: A line the page cannot read

- GIVEN a RomCenter DAT with a setting line that has no `=`, a line before any section, or a ROM line without ten fields separated by the not sign
- WHEN the user chooses it
- THEN the status line names the file, the line number and what is wrong, and no summary is shown

### Requirement: The page MUST read a DOSCenter DAT and show its header, counts and rows

#### Scenario: DOSCenter DAT

- GIVEN a DAT that starts with a `DOSCenter (` block of `Key: value` lines, followed by `game (` blocks holding a `name` line and one-line `file ( ... )` entries
- WHEN the user chooses it
- THEN the summary shows the header name, description, version and author and the counts
- AND the table lists every file with its size and CRC32, under the game named by the block

#### Scenario: Unquoted names and file dates

- GIVEN a file entry whose unquoted name holds spaces, followed by `size`, a `date` with its time, and `crc`
- WHEN the user chooses the DAT
- THEN the ROM keeps the whole name and records the date and time

#### Scenario: A line the page cannot read

- GIVEN a DOSCenter DAT with a header line that is not `Key: value`, a file entry that does not close on its line, a line outside any block, or a block the file never closes
- WHEN the user chooses it
- THEN the status line names the file, the line number and the problem, and no summary is shown

### Requirement: The page MUST read an OfflineList DAT and show its header, counts and rows

#### Scenario: OfflineList DAT

- GIVEN an XML DAT whose root is `<dat>`, with a `<configuration>` holding `datName`, `datVersion` and `system`, and `<game>` elements holding `title`, `romSize`, `publisher` and `<files>` with `<romCRC extension="...">` entries
- WHEN the user chooses it
- THEN the summary shows the DAT name, its version and the counts
- AND each game is named by its title, and each ROM is named by the title followed by its extension, with the game's romSize and the romCRC as its CRC32

#### Scenario: A game the page cannot read

- GIVEN an OfflineList DAT with a game that has no title, a romSize that is not a number, or a romCRC that is not a CRC32
- WHEN the user chooses it
- THEN the status line names the file, the line number and the problem, and no summary is shown

### Requirement: The page MUST read a DAT in the text encoding it was saved in and name that encoding

#### Scenario: UTF-16 with a byte order mark

- GIVEN a DAT saved as UTF-16 little or big endian, with or without a byte order mark, holding a game named with accented or Japanese letters
- WHEN the user chooses it
- THEN the game name shows those letters and the summary names the encoding UTF-16 LE or UTF-16 BE

#### Scenario: An XML declaration names the encoding

- GIVEN a Logiqx DAT that starts with `<?xml version="1.0" encoding="Shift_JIS"?>` and holds a game named `ソニック` in Shift_JIS bytes
- WHEN the user chooses it
- THEN the game name reads `ソニック`, the summary names the encoding Shift_JIS, and no warning is shown

### Requirement: The page MUST warn when it guesses a text encoding and MUST let the user read the DAT again in another one

#### Scenario: Bytes that are not UTF-8

- GIVEN a DAT whose bytes are not valid UTF-8, such as `é` saved as the single byte E9, and that names no encoding
- WHEN the user chooses it
- THEN the page reads it as Windows-1252, shows `é`, the summary names the encoding Windows-1252, and a notice says the encoding was a guess and how to choose another

#### Scenario: Choosing the encoding

- GIVEN a ClrMamePro DAT saved as Shift_JIS without any encoding marker, which loads with wrong names or fails under the guess
- WHEN the user picks Shift_JIS in the text encoding picker
- THEN the page reads the same file again, the game names read correctly, the summary names Shift_JIS, and the notice disappears

#### Scenario: A choice made before any DAT

- GIVEN no DAT is open and the user picked Shift_JIS
- WHEN a DAT is chosen
- THEN it is read as Shift_JIS

#### Scenario: A new DAT is detected again

- GIVEN a DAT is open in an encoding the user picked
- WHEN another DAT is chosen
- THEN its encoding is detected as if nothing had been picked, and the picker shows Detect automatically, so a choice made for one file never misreads the next

#### Scenario: Counts of one

- GIVEN a DAT with one game holding one ROM
- WHEN it loads
- THEN the status reads `gb.dat loaded. Games: 1, ROMs: 1.`, a form that stays grammatical for any count

### Requirement: The page MUST name the file and the line where reading stopped and load nothing from a broken DAT

#### Scenario: Invalid attribute value

- GIVEN a DAT whose third line holds `<rom name="a.gb" size="big"/>`
- WHEN the user chooses it
- THEN the status reads `broken.dat, line 3: invalid value: rom size="big"` and no summary or table is shown

#### Scenario: Unclosed ClrMamePro block

- GIVEN a ClrMamePro text DAT that ends inside the `game (` block opened on line 5
- WHEN the user chooses it
- THEN the status reads `broken.dat, line 5: the file ends before this game block is closed.`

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
- THEN only the rows holding that CRC32 remain, and the count reads `Rows: 1 of N`
