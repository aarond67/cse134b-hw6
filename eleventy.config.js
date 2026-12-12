export default function (eleventyConfig) {
    for (const directory of ['assets', 'scripts']) {
        eleventyConfig.addPassthroughCopy('src/' + directory);
    }
    eleventyConfig.addPassthroughCopy('src/styles.css');

    eleventyConfig.addCollection('portfolioProjects', collection => {
        return collection.getFilteredByTag('project').sort((a, b) => a.data.order - b.data.order);
    });

    return {
        dir: { input: 'src', output: '_site' },
        templateFormats: ['njk', 'md']
    };
}
