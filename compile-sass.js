const { Transform } = require('stream');
const path = require('path');
const sass = require('sass');

module.exports = function compileSass(options = {}) {
  return new Transform({
    objectMode: true,
    transform(file, encoding, done) {
      if (file.isNull()) return done(null, file);
      if (!file.isBuffer()) return done(new Error('Sass input must be buffered'));
      if (file.basename.startsWith('_')) return done();
      const cssPath = file.path.replace(/\.s[ac]ss$/, '.css');
      sass.render({
        ...options,
        file: file.path,
        data: file.contents.toString(),
        indentedSyntax: file.extname === '.sass',
        includePaths: [file.dirname],
        outFile: cssPath,
        sourceMap: Boolean(file.sourceMap),
        sourceMapContents: Boolean(file.sourceMap),
        omitSourceMapUrl: true
      }, (error, result) => {
        if (error) return done(error);
        try {
          if (result.map && file.sourceMap) {
            const map = JSON.parse(result.map.toString());
            map.file = path.relative(file.base, cssPath);
            map.sources = map.sources.map(src => path.relative(file.base, path.resolve(file.dirname, src)));
            require('vinyl-sourcemaps-apply')(file, map);
          }
          file.contents = result.css;
          file.path = cssPath;
          done(null, file);
        } catch (err) {
          done(err);
        }
      });
    }
  });
};
