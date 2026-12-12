export default {
    tags: ['project'],
    layout: 'project.njk',
    eleventyComputed: {
        permalink: data => '/projects/' + data.page.fileSlug + '/index.html',
        description: data => data.summary
    }
};
