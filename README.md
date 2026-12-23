# [diagrams.net] library for [simple-icons]

Load all [simple-icons] brands directly to [drawio].

<p align="center">
  <img src="https://github.com/Maddog2050/simple-icons-drawio/raw/develop/images/simple-icons-drawio.png" alt="Simple Icons in drawio">
</p>

## Usage

Inside a [drawio] project, go to `File` -> `Open library from` -> `URL` and
paste this URL:

```
https://raw.githubusercontent.com/Maddog2050/simple-icons-drawio/develop/simple-icons.xml
```

The library can take a few seconds to load. You can also [download the latest release](https://github.com/Maddog2050/simple-icons-drawio/releases/latest/download/simple-icons.xml).

You can also start a new project in [diagrams.net] with the simple-icons
library loaded using [this link](https://app.diagrams.net/?splash=0&clibs=Uhttps%3A%2F%2Fraw.githubusercontent.com%2FMaddog2050%2Fsimple-icons-drawio%2Fdevelop%2Fsimple-icons.xml):

```
https://app.diagrams.net/?splash=0&clibs=Uhttps%3A%2F%2Fraw.githubusercontent.com%2FMaddog2050%2Fsimple-icons-drawio%2Fdevelop%2Fsimple-icons.xml
```

Individual icons can be located using the shapes search tool:

<p align="center">
  <img src="https://github.com/Maddog2050/simple-icons-drawio/raw/develop/images/search-icon.png" alt="Simple Icons in drawio">
</p>

## Smaller libraries

To load fewer icons, open an alphabetical XML file from **File → Open Library**
in draw.io Desktop or **File → Open library from → Device** in diagrams.net.
Groups use the first character of the Simple Icons slug, with digits grouped
in `0-9.xml`. The next automated release will include these files alongside
the full library.

## Local builds

Use Node.js 24 and run `npm install`. Choose a build command below.

| Command | Output |
| --- | --- |
| `npm run build` | Full library in `simple-icons.xml` |
| `npm run build:partials` | Alphabetical libraries in `dist/partials/` |
| `npm run build:custom` | Filtered library in `dist/custom.xml` |

For a custom library, set one or both filters to comma-separated values.
`SI_DRAWIO_SLUGS_FILTER` selects [icon slugs](https://github.com/simple-icons/simple-icons/blob/develop/slugs.md).
`SI_DRAWIO_ALPHABET_FILTER` selects initial letters or digits.
When both are set, icons must match both filters.

```sh
SI_DRAWIO_SLUGS_FILTER=deno,diagramsdotnet,nodedotjs npm run build:custom
SI_DRAWIO_ALPHABET_FILTER=a,b,c npm run build:custom
```

Each custom build replaces `dist/custom.xml`. Run `npm test` to check the
filters and compare the alphabetical libraries with the full build.

[diagrams.net]: https://www.diagrams.net/
[drawio]: https://github.com/jgraph/drawio
[simple-icons]: https://simpleicons.org/
