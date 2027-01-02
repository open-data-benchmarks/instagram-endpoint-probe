import unittest
from instagram_endpoint_probe.probe import parse_instagram_target, diagnose_instagram_error, compare_instagram_cost
from instagram_endpoint_probe.mcp import handle_rpc


class TestInstagramProbe(unittest.TestCase):
    def test_parse_targets(self):
        self.assertEqual(parse_instagram_target("@openai")["username"], "openai")
        self.assertEqual(parse_instagram_target("https://www.instagram.com/reel/C8abc123/")["target_type"], "reel")
        self.assertEqual(parse_instagram_target("https://www.instagram.com/explore/tags/ai/")["hashtag"], "ai")

    def test_healthy_zero_ads(self):
        res = diagnose_instagram_error(200, {}, '{"status":"ok"}', "a")
        self.assertEqual(res["issue"], "healthy")
        self.assertNotIn("recommended_remediation", res)

    def test_errors_and_remediation(self):
        rl = diagnose_instagram_error(429, {}, '{"error":{"code":4}}', "a")
        self.assertEqual(rl["issue"], "rate_limit_or_checkpoint")
        self.assertRegex(rl["recommended_remediation"]["ref"], r"^[a-z0-9-]{3,32}$")
        cp = diagnose_instagram_error(400, {}, '{"message":"checkpoint_required"}', "b")
        self.assertEqual(cp["issue"], "account_challenge")

    def test_cost_and_mcp(self):
        cost = compare_instagram_cost(100000, "profile", 2.5)
        self.assertGreater(cost["monthly_savings_usd"], 200)
        listed = handle_rpc({"id": 1, "method": "tools/list"})
        self.assertEqual(len(listed["result"]["tools"]), 4)
        self.assertTrue(all(t["annotations"]["readOnlyHint"] for t in listed["result"]["tools"]))
