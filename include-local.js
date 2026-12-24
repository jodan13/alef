const fs = require("fs");
const path = require("path");
const { Transform } = require("stream");

const root = fs.realpathSync(__dirname) + path.sep;

// Expand the one-level local //= directives used by index.html and main.js.
module.exports = function includeLocal() {
  return new Transform({
    objectMode: true,
    transform(file, encoding, done) {
      try {
        const text = file.contents.toString("utf8").replace(/\r\n/g, "\n").replace(/\n$/, "");
        const result = text.replace(/^([ \t]*)\/\/=[ \t]+(\S+)[ \t]*$/gm, (_, indent, name) => {
          const source = fs.realpathSync(path.resolve(file.dirname, name));
          if (!source.startsWith(root) || !/\.(html|js)$/.test(source)) {
            throw new Error("Invalid local include: " + name);
          }
          return fs.readFileSync(source, "utf8").replace(/\r\n/g, "\n")
            .replace(/\n$/, "").replace(/^/gm, indent);
        });
        file.contents = Buffer.from(result);
        done(null, file);
      } catch (error) {
        done(error);
      }
    }
  });
};

