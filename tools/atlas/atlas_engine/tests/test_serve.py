import unittest

import atlas


class ServeStaysInsideItsFolders(unittest.TestCase):
    def test_paths_outside_the_build_fall_back_to_the_page(self):
        handler = atlas.Handler.__new__(atlas.Handler)
        index = str(atlas.WEB_DIST / "index.html")
        for path in ("/../../atlas.toml", "/../../../../.env.local", "/../../../../package.json"):
            self.assertEqual(handler.translate_path(path), index)
        self.assertTrue(handler.translate_path("/data/../atlas.toml").endswith("__missing__"))
