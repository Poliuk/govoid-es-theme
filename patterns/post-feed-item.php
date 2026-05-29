<?php
/**
 * Title: Entrada del feed
 * Slug: govoid/post-feed-item
 * Description: Elemento de lista del feed: título, meta (categoría, fecha, tiempo de lectura) y extracto.
 * Categories: govoid, posts
 * Keywords: entrada, feed, lista, post, item
 * Block Types: core/post-template
 * Post Types: post
 */
?>
<!-- wp:group {"className":"govoid-post-item","layout":{"type":"constrained"}} -->
<div class="wp-block-group govoid-post-item">

	<!-- wp:group {"className":"govoid-post-meta","layout":{"type":"flex","flexWrap":"wrap","alignItems":"center"}} -->
	<div class="wp-block-group govoid-post-meta">
		<!-- wp:post-terms {"term":"category","className":"govoid-category-label","style":{"typography":{"fontFamily":"var:preset|font-family|mono","fontSize":"var:preset|font-size|xs"},"color":{"text":"var:preset|color|accent"}}} /-->
		<!-- wp:post-date {"format":"j M Y","className":"govoid-date","style":{"typography":{"fontFamily":"var:preset|font-family|mono","fontSize":"var:preset|font-size|xs"},"color":{"text":"var:preset|color|muted"}}} /-->
	</div>
	<!-- /wp:group -->

	<!-- wp:post-title {"level":2,"isLink":true,"className":"govoid-post-title","style":{"typography":{"fontFamily":"var:preset|font-family|mono","fontWeight":"500","letterSpacing":"-0.02em"}}} /-->

	<!-- wp:post-excerpt {"moreText":"","excerptLength":35,"className":"govoid-excerpt"} /-->

	<!-- wp:read-more {"content":"Leer más →","className":"govoid-read-more","style":{"typography":{"fontFamily":"var:preset|font-family|mono","fontSize":"var:preset|font-size|sm"},"color":{"text":"var:preset|color|accent"}}} /-->

</div>
<!-- /wp:group -->
